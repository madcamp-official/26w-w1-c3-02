# 회원 API: 회원가입, 로그인, 로그아웃, 내 정보, 회원 목록 (API 문서 A-01 ~ A-06)
import re
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import AfterValidator, BaseModel, Field, StringConstraints
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, delete, select

from auth import check_password, clear_login, get_current_member, hash_password, save_login
from database import get_db
from models import GENRES, SESSIONS, Member, MemberGenre, MemberSession, MemberVideo

router = APIRouter(prefix="/api")

MAX_COUNT = 5  # 한 사람이 올릴 수 있는 영상 수. 파일과 링크를 합친다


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
GenreOther = Annotated[str, StringConstraints(strip_whitespace=True, max_length=30), AfterValidator(lambda g: g or None)]
VideoUrl = Annotated[str, StringConstraints(strip_whitespace=True, max_length=500), AfterValidator(check_video_url)]


class SignupInput(BaseModel):
    name: Name
    email: Email
    password: Password
    sessions: set[Literal[SESSIONS]] = Field(min_length=1)
    genres: set[Literal[GENRES]] = Field(min_length=1)
    genre_other: GenreOther | None = None  # '그 외 장르'를 골랐을 때 직접 적은 이름
    message: Message | None = None
    video_urls: list[VideoUrl] = Field(default=[], max_length=MAX_COUNT)  # 영상 파일은 가입한 뒤에 올린다


class LoginInput(BaseModel):
    email: str = Field(max_length=300)
    password: str = Field(max_length=100)
    keep: bool = False  # 로그인 상태 유지를 체크했는지


class MyInfoInput(BaseModel):
    message: Message | None = None
    genres: set[Literal[GENRES]] = Field(default=set(), min_length=1)  # 보냈으면 1개 이상이어야 한다
    genre_other: GenreOther | None = None  # genres와 함께 보낸다


# ---------- 화면에 돌려주는 값 ----------

def get_videos(db: Session, member: Member) -> list[MemberVideo]:
    return db.exec(select(MemberVideo).where(MemberVideo.member_id == member.id).order_by(MemberVideo.id)).all()


# 다른 회원에게도 보여주는 영상 정보. 파일 이름은 넣지 않는다.
def video_info(video: MemberVideo) -> dict:
    return {"id": video.id, "url": video.url or f"/api/videos/{video.file_name}"}


# 나에게만 보여주는 영상 정보
def my_video_info(video: MemberVideo) -> dict:
    kind = "file" if video.file_name else "link"
    return {**video_info(video), "kind": kind, "title": video.title, "size": video.size}


# 이름 블록에 쓰는 회원 정보. 이메일은 넣지 않는다.
def member_info(db: Session, member: Member) -> dict:
    mine = db.exec(select(MemberSession.session).where(MemberSession.member_id == member.id)).all()
    likes = db.exec(select(MemberGenre).where(MemberGenre.member_id == member.id)).all()
    likes = {like.genre: like.other_name for like in likes}  # 장르 코드: 직접 적은 이름
    return {
        "id": member.id,
        "name": member.name,
        "sessions": [s for s in SESSIONS if s in mine],
        "genres": [g for g in GENRES if g in likes],
        "genre_other": likes.get("etc"),
        "message": member.message,
        "videos": [video_info(v) for v in get_videos(db, member)],
    }


def my_info(db: Session, me: Member) -> dict:
    return {**member_info(db, me), "email": me.email, "videos": [my_video_info(v) for v in get_videos(db, me)]}


# 고른 장르를 적는다. 직접 적은 이름은 '그 외 장르' 줄에만 넣는다.
def add_genres(db: Session, member: Member, data: SignupInput | MyInfoInput):
    for genre in data.genres:
        other_name = data.genre_other if genre == "etc" else None
        db.add(MemberGenre(member_id=member.id, genre=genre, other_name=other_name))


# ---------- API ----------

# A-01 회원가입
@router.post("/signup", status_code=201)
def signup(data: SignupInput, db: Session = Depends(get_db)):
    member = Member(
        name=data.name,
        email=data.email,
        password_hash=hash_password(data.password),
        message=data.message,
    )
    try:
        db.add(member)
        db.flush()  # 회원 번호(member.id)를 먼저 받는다
        for session in data.sessions:
            db.add(MemberSession(member_id=member.id, session=session))
        add_genres(db, member, data)
        for url in filter(None, data.video_urls):  # 빈 주소는 뺀다
            db.add(MemberVideo(member_id=member.id, url=url))
        db.commit()
    except IntegrityError:  # 같은 이메일이 이미 있다
        db.rollback()
        raise HTTPException(409, "이미 가입한 이메일입니다")
    return member_info(db, member)


# A-02 로그인
@router.post("/login")
def login(data: LoginInput, response: Response, db: Session = Depends(get_db)):
    email = data.email.strip().lower()
    member = db.exec(select(Member).where(Member.email == email)).first()
    if member is None or not check_password(data.password, member.password_hash):
        raise HTTPException(401, "이메일 또는 비밀번호가 맞지 않습니다")
    save_login(response, member.id, data.keep)
    return my_info(db, member)


# A-03 로그아웃
@router.post("/logout", status_code=204)
def logout(response: Response):
    clear_login(response)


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
    if "message" in data.model_fields_set:
        me.message = data.message
    if "genres" in data.model_fields_set:  # 전에 고른 장르를 지우고 새로 적는다
        db.exec(delete(MemberGenre).where(MemberGenre.member_id == me.id))
        add_genres(db, me, data)
    db.add(me)
    db.commit()
    return my_info(db, me)


# A-06 회원 목록
@router.get("/members")
def list_members(db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    members = db.exec(select(Member).order_by(Member.name, Member.id)).all()
    return [member_info(db, m) for m in members]
