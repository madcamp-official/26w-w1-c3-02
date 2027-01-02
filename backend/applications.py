# 지원 API: 자리에 지원하기, 지원 취소
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, select

from auth import get_current_member
from database import get_db
from models import Application, Member, Post, Slot, Unread

router = APIRouter(prefix="/api")


# 자리에 지원하기
@router.post("/slots/{slot_id}/applications", status_code=201)
def apply(slot_id: int, db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    slot = db.get(Slot, slot_id)
    if slot is None:
        raise HTTPException(404, "없는 글입니다")
    leader_id = db.get(Post, slot.post_id).leader_id
    if leader_id == me.id:
        raise HTTPException(403, "내가 올린 글에는 지원할 수 없습니다")
    if slot.member_id is not None:
        raise HTTPException(409, "이미 구해진 자리입니다")
    # 한 글에서 한 사람은 한 자리만 맡는다
    if db.exec(select(Slot).where(Slot.post_id == slot.post_id, Slot.member_id == me.id)).first():
        raise HTTPException(409, "이 글에서 이미 맡은 자리가 있습니다")
    # 한 글에는 한 자리만 지원할 수 있다. 다른 자리에 지원하려면 먼저 취소해야 한다.
    pending = select(Application.slot_id).join(Slot).where(
        Slot.post_id == slot.post_id, Application.applicant_id == me.id, Application.status == "pending"
    )
    applied_slot_ids = db.exec(pending).all()
    if slot_id in applied_slot_ids:
        raise HTTPException(409, "이미 지원한 자리입니다")
    if applied_slot_ids:
        raise HTTPException(409, "이미 이 곡의 다른 세션에 지원했습니다. 먼저 지원을 취소해 주세요")

    application = Application(slot_id=slot_id, applicant_id=me.id)  # 상태는 '대기'로 시작한다
    try:
        db.add(application)
        db.flush()  # DB에 먼저 보내서 지원 번호를 받는다
        db.add(Unread(member_id=leader_id, application_id=application.id))
        db.commit()
    except IntegrityError:  # 버튼을 빠르게 두 번 눌러 같은 지원이 동시에 들어왔다
        db.rollback()
        raise HTTPException(409, "이미 지원한 자리입니다")
    return {"id": application.id, "slot_id": slot_id, "status": application.status}


# 지원 취소. 결과가 나오기 전에만 할 수 있다.
@router.delete("/applications/{application_id}", status_code=204)
def cancel(application_id: int, db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    application = db.get(Application, application_id)
    if application is None:
        raise HTTPException(404, "없는 지원입니다")
    if application.applicant_id != me.id:
        raise HTTPException(403, "내 지원이 아닙니다")
    if application.status != "pending":
        raise HTTPException(409, "이미 결과가 나온 지원입니다")
    db.delete(application)
    db.commit()
