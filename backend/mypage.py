# 마이페이지 API: 내 글과 지원 현황, 글 삭제, 수락과 거절, 참가자 내보내기, 내가 지원한 글, 알림
# 내 정보는 members.py, 지원하기와 지원 취소는 applications.py에 있다.
from datetime import timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import delete, func, update
from sqlmodel import Session, select

from auth import get_current_member
from database import get_db
from members import member_info
from models import Application, Member, Notification, Post, Slot, Unread
from posts import posts_info

router = APIRouter(prefix="/api")


# ---------- 내가 올린 글 ----------

# 글 하나에 온 지원. 결과를 기다리는 것과 이미 정한 것이 모두 들어 있다. 먼저 지원한 순서로 돌려준다.
def post_applications(db: Session, post: Post) -> list[dict]:
    rows = db.exec(
        select(Application, Slot, Member)
        .join(Slot, Application.slot_id == Slot.id)
        .join(Member, Application.applicant_id == Member.id)
        .where(Slot.post_id == post.id)
        .order_by(Application.id)
    ).all()
    return [
        {
            "id": application.id,
            "session": slot.session,
            "slot_no": slot.slot_no,
            "status": application.status,
            "applicant": member_info(db, applicant),
        }
        for application, slot, applicant in rows
    ]


# A-14 내가 올린 글. 최신 글부터 돌려준다.
@router.get("/me/posts")
def list_my_posts(db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    posts = db.exec(select(Post).where(Post.leader_id == me.id).order_by(Post.id.desc())).all()
    result = []
    for p, info in zip(posts, posts_info(db, posts, me)):
        applications = post_applications(db, p)
        result.append({
            "id": p.id,
            "song": p.song,
            "artist": p.artist,
            "slots": info["slots"],  # 자리마다 누가 맡았는지
            "applications": [a for a in applications if a["status"] == "pending"],
            "decided": [a for a in applications if a["status"] != "pending"],  # 수락하거나 거절한 내역
        })
    return result


# A-09 글 삭제. 글의 자리와 지원도 DB가 함께 지운다. 알림은 보내지 않는다.
@router.delete("/posts/{post_id}", status_code=204)
def delete_post(post_id: int, db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    post = db.get(Post, post_id)
    if post is None:
        raise HTTPException(404, "삭제된 글입니다")
    if post.leader_id != me.id:
        raise HTTPException(403, "내가 올린 글만 삭제할 수 있습니다")
    db.delete(post)
    db.commit()


# ---------- 수락과 거절 ----------

# 수락하거나 거절할 지원과 그 글을 찾는다. 내가 올린 글의 지원이 아니면 403으로 답한다.
def find_application_to_decide(db: Session, application_id: int, me: Member) -> tuple[Application, Post]:
    application = db.get(Application, application_id)
    if application is None:
        raise HTTPException(404, "취소된 지원입니다")
    slot = db.get(Slot, application.slot_id)
    # with_for_update: 처리하는 동안 같은 글의 다른 수락이 끼어들지 못하게 잠근다 (PostgreSQL에서 동작)
    post = db.get(Post, slot.post_id, with_for_update=True)
    if post.leader_id != me.id:
        raise HTTPException(403, "내가 올린 글의 지원만 정할 수 있습니다")
    return application, post


# 대기 중인 지원의 상태를 바꾼다. 그사이 결과가 나왔으면 409로 답한다.
def decide(db: Session, application: Application, status: str):
    changed = db.exec(
        update(Application)
        .where(Application.id == application.id, Application.status == "pending")
        .values(status=status)
    )
    if changed.rowcount == 0:
        raise HTTPException(409, "이미 결과가 나왔습니다")


# 알림을 하나 만든다. 글이 지워져도 남도록 곡과 가수를 따로 적는다.
def add_notification(db: Session, member_id: int, type: str, post: Post):
    notification = Notification(member_id=member_id, type=type, song=post.song, artist=post.artist, leader_id=post.leader_id)
    db.add(notification)
    db.flush()  # DB에 먼저 보내서 알림 번호를 받는다
    db.add(Unread(member_id=member_id, notification_id=notification.id))


# A-12 수락. 아래 변화를 한꺼번에 저장하고, 중간에 실패하면 모두 취소된다.
@router.post("/applications/{application_id}/accept")
def accept(application_id: int, db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    application, post = find_application_to_decide(db, application_id, me)
    slot_id, applicant_id = application.slot_id, application.applicant_id
    decide(db, application, "accepted")

    # 한 글에서 한 사람은 한 자리만 맡는다
    if db.exec(select(Slot).where(Slot.post_id == post.id, Slot.member_id == applicant_id)).first():
        raise HTTPException(409, "이미 이 글에서 맡은 자리가 있는 회원입니다")

    # 자리가 아직 비어 있을 때만 지원자를 넣는다
    filled = db.exec(update(Slot).where(Slot.id == slot_id, Slot.member_id.is_(None)).values(member_id=applicant_id))
    if filled.rowcount == 0:
        raise HTTPException(409, "이미 구해진 자리입니다")
    add_notification(db, applicant_id, "accepted", post)

    # 같은 자리의 다른 지원은 자동으로 거절한다
    others = select(Application).where(Application.slot_id == slot_id, Application.status == "pending")
    for other in db.exec(others).all():
        other.status = "rejected"
        add_notification(db, other.applicant_id, "rejected", post)

    # 수락된 사람이 이 글의 다른 자리에 낸 지원은 지운다. 이미 한 자리를 맡았기 때문이다.
    db.exec(delete(Application).where(
        Application.applicant_id == applicant_id,
        Application.status == "pending",
        Application.slot_id.in_(select(Slot.id).where(Slot.post_id == post.id)),
    ))
    db.commit()
    return {"id": application_id, "slot_id": slot_id, "status": "accepted"}


# A-13 거절. 자리는 빈 채로 남는다.
@router.post("/applications/{application_id}/reject")
def reject(application_id: int, db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    application, post = find_application_to_decide(db, application_id, me)
    slot_id = application.slot_id
    decide(db, application, "rejected")
    add_notification(db, application.applicant_id, "rejected", post)
    db.commit()
    return {"id": application_id, "slot_id": slot_id, "status": "rejected"}


# 수락/거절 내역 지우기. 내역만 사라지고, 수락된 사람의 자리와 지원자가 받은 알림은 그대로 남는다.
@router.delete("/me/decisions/{application_id}", status_code=204)
def delete_decision(application_id: int, db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    application, _ = find_application_to_decide(db, application_id, me)
    if application.status == "pending":
        raise HTTPException(409, "아직 결과를 정하지 않은 지원입니다")
    db.delete(application)
    db.commit()


# ---------- 참가자 편집 ----------

# 참가자 내보내기. 자리는 다시 구하는 중이 되고, 내보낸 회원은 알림을 받는다.
@router.delete("/slots/{slot_id}/member", status_code=204)
def remove_member(slot_id: int, db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    slot = db.get(Slot, slot_id)
    if slot is None:
        raise HTTPException(404, "없는 글입니다")
    post = db.get(Post, slot.post_id, with_for_update=True)
    if post.leader_id != me.id:
        raise HTTPException(403, "내가 올린 글의 참가자만 내보낼 수 있습니다")
    db.refresh(slot)  # 잠그는 동안 바뀌었을 수 있어서 다시 읽는다
    if slot.member_id is None:
        raise HTTPException(409, "이미 비어 있는 자리입니다")
    if slot.member_id == me.id:
        raise HTTPException(409, "팀장은 자기 자리에서 나갈 수 없습니다")

    add_notification(db, slot.member_id, "removed", post)
    # 더는 참가자가 아니므로 '수락' 내역도 지운다
    db.exec(delete(Application).where(
        Application.slot_id == slot_id,
        Application.applicant_id == slot.member_id,
        Application.status == "accepted",
    ))
    slot.member_id = None
    db.add(slot)
    db.commit()


# ---------- 내가 지원한 글 ----------

# A-15 결과를 기다리는 내 지원. 최근에 지원한 것부터 돌려준다.
@router.get("/me/applications")
def list_my_applications(db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    rows = db.exec(
        select(Application, Slot, Post, Member)
        .join(Slot, Application.slot_id == Slot.id)
        .join(Post, Slot.post_id == Post.id)
        .join(Member, Post.leader_id == Member.id)
        .where(Application.applicant_id == me.id, Application.status == "pending")
        .order_by(Application.id.desc())
    ).all()
    return [
        {
            "id": application.id,
            "leader": member_info(db, leader),
            "song": post.song,
            "artist": post.artist,
            "session": slot.session,
            "slot_no": slot.slot_no,
        }
        for application, slot, post, leader in rows
    ]


# ---------- 알림 ----------

# A-16 내 알림. 최신 알림부터 돌려준다.
@router.get("/me/notifications")
def list_notifications(db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    rows = db.exec(
        select(Notification, Member)
        .join(Member, Notification.leader_id == Member.id)
        .where(Notification.member_id == me.id)
        .order_by(Notification.id.desc())
    ).all()
    return [
        {
            "id": n.id,
            "type": n.type,
            "song": n.song,
            "artist": n.artist,
            "leader": member_info(db, leader),
            # SQLite는 시간대를 저장하지 않아서 다시 붙인다
            "created_at": n.created_at if n.created_at.tzinfo else n.created_at.replace(tzinfo=timezone.utc),
        }
        for n, leader in rows
    ]


# A-17 알림 지우기. 다른 사람의 알림도 '없는 알림'이라고 답한다.
@router.delete("/notifications/{notification_id}", status_code=204)
def delete_notification(notification_id: int, db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    notification = db.get(Notification, notification_id)
    if notification is None or notification.member_id != me.id:
        raise HTTPException(404, "없는 알림입니다")
    db.delete(notification)
    db.commit()


# ---------- 아직 보지 않은 것 ----------

# 아직 보지 않은 알림과 내 글에 온 새 지원의 개수
@router.get("/me/unread")
def count_unread(db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    return {"count": db.exec(select(func.count()).select_from(Unread).where(Unread.member_id == me.id)).one()}


# 모두 본 것으로 바꾼다. 알림과 지원은 그대로 남는다.
@router.delete("/me/unread", status_code=204)
def clear_unread(db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    db.exec(delete(Unread).where(Unread.member_id == me.id))
    db.commit()
