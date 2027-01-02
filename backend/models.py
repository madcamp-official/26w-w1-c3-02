# DB 표를 정의하는 파일. class 하나가 표 하나, 줄 하나가 칸 하나다.
# DB 스키마 문서와 똑같이 맞춘다.
from datetime import datetime, timezone

from sqlalchemy import BigInteger, CheckConstraint, DateTime, Index, UniqueConstraint, text
from sqlmodel import Field, SQLModel

# 세션 이름. DB에는 영어로 저장하고 화면에서 한글로 바꾼다.
SESSIONS = ("vocal", "guitar", "drum", "keyboard", "bass")
ONLY_SESSIONS = f"session IN {SESSIONS}"

# 좋아하는 장르. 한글 이름은 화면(frontend/src/genres.js)에 있다.
GENRES = ("rock", "indie", "metal", "punk", "ballad", "kpop", "jpop", "pop", "jazz", "rnb", "etc")


def now():
    return datetime.now(timezone.utc)


# 회원
class Member(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str = Field(max_length=20)
    email: str = Field(max_length=254, unique=True)
    password_hash: str = Field(max_length=255)
    message: str | None = Field(default=None, max_length=200)
    created_at: datetime = Field(default_factory=now, sa_type=DateTime(timezone=True))


# 회원의 희망 세션 (한 회원이 여러 줄)
class MemberSession(SQLModel, table=True):
    __tablename__ = "member_session"
    __table_args__ = (CheckConstraint(ONLY_SESSIONS),)

    member_id: int = Field(foreign_key="member.id", ondelete="CASCADE", primary_key=True)
    session: str = Field(max_length=10, primary_key=True)


# 회원이 좋아하는 장르 (한 회원이 여러 줄)
class MemberGenre(SQLModel, table=True):
    __tablename__ = "member_genre"
    __table_args__ = (
        CheckConstraint(f"genre IN {GENRES}"),
        CheckConstraint("other_name IS NULL OR genre = 'etc'"),
    )

    member_id: int = Field(foreign_key="member.id", ondelete="CASCADE", primary_key=True)
    genre: str = Field(max_length=10, primary_key=True)
    other_name: str | None = Field(default=None, max_length=30)  # '그 외 장르'(etc)일 때 직접 적은 이름


# 회원의 연주 영상 (한 회원이 여러 줄). 링크면 url, 올린 파일이면 file_name에 적는다.
class MemberVideo(SQLModel, table=True):
    __tablename__ = "member_video"
    __table_args__ = (CheckConstraint("(url IS NULL) <> (file_name IS NULL)"),)  # 둘 중 하나만

    id: int | None = Field(default=None, primary_key=True)
    member_id: int = Field(foreign_key="member.id", ondelete="CASCADE")
    url: str | None = Field(default=None, max_length=500)
    file_name: str | None = Field(default=None, max_length=50)  # uploads 폴더에 저장한 이름
    title: str | None = Field(default=None, max_length=100)  # 올린 사람의 파일 이름
    size: int | None = Field(default=None, sa_type=BigInteger)  # 파일 크기(바이트)
    created_at: datetime = Field(default_factory=now, sa_type=DateTime(timezone=True))


# 구인 글 (글 하나에 곡 하나)
class Post(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    leader_id: int = Field(foreign_key="member.id")
    song: str = Field(max_length=50)
    artist: str = Field(max_length=50)
    # 검색할 때만 쓰는 다른 표기. 예: 크립 / 라디오헤드
    song_alias: str | None = Field(default=None, max_length=100)
    artist_alias: str | None = Field(default=None, max_length=100)
    comment: str | None = Field(default=None, max_length=200)
    created_at: datetime = Field(default_factory=now, sa_type=DateTime(timezone=True))


# 구인 글의 자리. member_id가 비어 있으면 아직 구하는 중이다.
class Slot(SQLModel, table=True):
    __table_args__ = (
        UniqueConstraint("post_id", "session", "slot_no"),
        CheckConstraint(ONLY_SESSIONS),
        CheckConstraint("slot_no = 1 OR (session = 'guitar' AND slot_no = 2)"),
    )

    id: int | None = Field(default=None, primary_key=True)
    post_id: int = Field(foreign_key="post.id", ondelete="CASCADE")
    session: str = Field(max_length=10)
    slot_no: int = 1
    member_id: int | None = Field(default=None, foreign_key="member.id")


# 지원. 같은 자리에 '대기' 지원은 한 사람에 하나만 둘 수 있다.
class Application(SQLModel, table=True):
    __table_args__ = (
        CheckConstraint("status IN ('pending', 'accepted', 'rejected')"),
        Index(
            "one_pending", "slot_id", "applicant_id", unique=True,
            sqlite_where=text("status = 'pending'"),
            postgresql_where=text("status = 'pending'"),
        ),
    )

    id: int | None = Field(default=None, primary_key=True)
    slot_id: int = Field(foreign_key="slot.id", ondelete="CASCADE")
    applicant_id: int = Field(foreign_key="member.id")
    status: str = Field(default="pending", max_length=10)


# 수락, 거절, 참여 취소(removed) 알림. 글이 지워져도 남도록 곡과 가수를 따로 적는다.
class Notification(SQLModel, table=True):
    __table_args__ = (CheckConstraint("type IN ('accepted', 'rejected', 'removed')"),)

    id: int | None = Field(default=None, primary_key=True)
    member_id: int = Field(foreign_key="member.id")
    type: str = Field(max_length=20)
    song: str = Field(max_length=50)
    artist: str = Field(max_length=50)
    leader_id: int = Field(foreign_key="member.id")
    created_at: datetime = Field(default_factory=now, sa_type=DateTime(timezone=True))


# 아직 보지 않은 알림과, 내 글에 온 새 지원. 상단 메뉴의 빨간 숫자에 쓰고, 마이페이지를 열면 지운다.
# 알림이나 지원이 지워지면 여기서도 함께 지워진다.
class Unread(SQLModel, table=True):
    __table_args__ = (CheckConstraint("(notification_id IS NULL) <> (application_id IS NULL)"),)  # 둘 중 하나만

    id: int | None = Field(default=None, primary_key=True)
    member_id: int = Field(foreign_key="member.id", ondelete="CASCADE", index=True)
    notification_id: int | None = Field(default=None, foreign_key="notification.id", ondelete="CASCADE")
    application_id: int | None = Field(default=None, foreign_key="application.id", ondelete="CASCADE")
