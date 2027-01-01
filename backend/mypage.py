# 마이페이지 API: 내가 올린 글 보기, 글 삭제 (API 문서 A-09, A-14)
# 내 정보를 보고 고치는 API(A-04, A-05)는 members.py에 있다.
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from auth import get_current_member
from database import get_db
from members import member_info
from models import Application, Member, Post, Slot

router = APIRouter(prefix="/api")


# 글 하나에 온 지원 중 결과를 기다리는 것. 먼저 지원한 순서로 돌려준다.
def pending_applications(db: Session, post: Post) -> list[dict]:
    rows = db.exec(
        select(Application, Slot, Member)
        .join(Slot, Application.slot_id == Slot.id)
        .join(Member, Application.applicant_id == Member.id)
        .where(Slot.post_id == post.id, Application.status == "pending")
        .order_by(Application.id)
    ).all()
    return [
        {
            "id": application.id,
            "session": slot.session,
            "slot_no": slot.slot_no,
            "applicant": member_info(db, applicant),
        }
        for application, slot, applicant in rows
    ]


# A-14 내가 올린 글. 최신 글부터 돌려준다.
@router.get("/me/posts")
def list_my_posts(db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    posts = db.exec(select(Post).where(Post.leader_id == me.id).order_by(Post.id.desc())).all()
    return [
        {"id": p.id, "song": p.song, "artist": p.artist, "applications": pending_applications(db, p)}
        for p in posts
    ]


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
