# 회원 API: 회원가입, 로그인, 로그아웃, 내 정보, 회원 목록 (API 문서 A-01 ~ A-06)
import re
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import AfterValidator, BaseModel, Field, StringConstraints
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, select

from auth import check_password, get_current_member, hash_password
from database import get_db
from models import SESSIONS, Member, MemberSession
from videos import delete_video

router = APIRouter(prefix="/api")


# ---------- 화면이 보내는 값과 조건 ----------

def check_video_url(url: str) -> str | None:
    if url and not re.fullmatch(r"https://\S+", url):
        raise ValueError("https://로 시작해야 합니다")
    return url or None


Name = Annotated[str, StringConstraints(strip_whitespace=True, pattern=r"^[가-힣]{1,20}$")]
Email = Annotated[str, StringConstraints(
    strip_whitespace=True, to_lower=True, max_length=254, pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$",
)]
Password = Annotated[str, StringConstraints(pattern=r"^[0-9]{6}$")]
Message = Annotated[str, StringConstraints(strip_whitespace=True, max_length=200), AfterValidator(lambda m: m or None)]
VideoUrl = Annotated[str, StringConstraints(strip_whitespace=True, max_length=500), AfterValidator(check_video_url)]


class SignupInput(BaseModel):
    name: Name
    email: Email
    password: Password
    sessions: set[Literal[SESSIONS]] = Field(min_length=1)
    message: Message | None = None
    video_url: VideoUrl | None = None


class LoginInput(BaseModel):
    email: str = Field(max_length=300)
    password: str = Field(max_length=100)


class MyInfoInput(BaseModel):
    message: Message | None = None
    video_url: VideoUrl | None = None


# ---------- 화면에 돌려주는 값 ----------

# 이름 블록에 쓰는 회원 정보. 이메일은 넣지 않는다.
def member_info(db: Session, member: Member) -> dict:
    mine = db.exec(select(MemberSession.session).where(MemberSession.member_id == member.id)).all()
    return {
        "id": member.id,
        "name": member.name,
        "sessions": [s for s in SESSIONS if s in mine],
        "message": member.message,
        "video_url": member.video_url,
    }


def my_info(db: Session, me: Member) -> dict:
    return {**member_info(db, me), "email": me.email}


# ---------- API ----------

# A-01 회원가입
@router.post("/signup", status_code=201)
def signup(data: SignupInput, db: Session = Depends(get_db)):
    member = Member(
        name=data.name,
        email=data.email,
        password_hash=hash_password(data.password),
        message=data.message,
        video_url=data.video_url,
    )
    try:
        db.add(member)
        db.flush()  # 회원 번호(member.id)를 먼저 받는다
        for session in data.sessions:
            db.add(MemberSession(member_id=member.id, session=session))
        db.commit()
    except IntegrityError:  # 같은 이메일이 이미 있다
        db.rollback()
        raise HTTPException(409, "이미 가입한 이메일입니다")
    return member_info(db, member)


# A-02 로그인
@router.post("/login")
def login(data: LoginInput, request: Request, db: Session = Depends(get_db)):
    email = data.email.strip().lower()
    member = db.exec(select(Member).where(Member.email == email)).first()
    if member is None or not check_password(data.password, member.password_hash):
        raise HTTPException(401, "이메일 또는 비밀번호가 맞지 않습니다")
    request.session["member_id"] = member.id  # 쿠키에 회원 번호를 남긴다
    return my_info(db, member)


# A-03 로그아웃
@router.post("/logout", status_code=204)
def logout(request: Request):
    request.session.clear()


# A-04 내 정보 보기
@router.get("/me")
def get_me(db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    return my_info(db, me)


# A-05 내 정보 고치기. 화면이 보낸 칸만 바꾼다.
@router.patch("/me")
def update_me(
    data: MyInfoInput,
    db: Session = Depends(get_db),
    me: Member = Depends(get_current_member),
):
    old_video = me.video_url
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(me, field, value)
    db.add(me)
    db.commit()
    if me.video_url != old_video:
        delete_video(old_video)  # 올렸던 파일이면 지운다
    return my_info(db, me)


# A-06 회원 목록
@router.get("/members")
def list_members(db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    members = db.exec(select(Member).order_by(Member.name, Member.id)).all()
    return [member_info(db, m) for m in members]
