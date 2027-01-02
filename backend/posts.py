# 구인 글 API: 글 목록, 글 등록
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import AfterValidator, BaseModel, Field, StringConstraints, model_validator
from sqlmodel import Session, select

from auth import get_current_member
from database import get_db
from members import member_info
from models import SESSIONS, Application, Member, Post, Slot

router = APIRouter(prefix="/api")

# 글 안에서 자리를 보여주는 순서 (와이어프레임과 같다)
SLOT_ORDER = ("guitar", "keyboard", "drum", "bass", "vocal")


# ---------- 화면이 보내는 값과 조건 ----------

ShortText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)]
Alias = Annotated[str, StringConstraints(strip_whitespace=True, max_length=100), AfterValidator(lambda a: a or None)]
Comment = Annotated[str, StringConstraints(strip_whitespace=True, max_length=200), AfterValidator(lambda c: c or None)]


class SlotInput(BaseModel):
    session: Literal[SESSIONS]
    slot_no: Literal[1, 2] = 1  # 기타 2만 2번이고 나머지는 1번
    member_id: int | None = None  # 비어 있으면 '구인 필요'


class PostInput(BaseModel):
    song: ShortText
    artist: ShortText
    song_alias: Alias | None = None  # 곡과 가수의 다른 표기. 검색할 때 쓴다
    artist_alias: Alias | None = None
    comment: Comment | None = None
    slots: list[SlotInput] = Field(min_length=1)

    @model_validator(mode="after")
    def check_slots(self):
        picked = [(slot.session, slot.slot_no) for slot in self.slots]
        if len(picked) != len(set(picked)):
            raise ValueError("같은 자리를 두 번 넣을 수 없습니다")
        if any(slot_no == 2 and session != "guitar" for session, slot_no in picked):
            raise ValueError("두 번째 자리는 기타만 만들 수 있습니다")
        if ("guitar", 2) in picked and ("guitar", 1) not in picked:
            raise ValueError("기타 1이 있어야 기타 2를 넣을 수 있습니다")
        people = [slot.member_id for slot in self.slots if slot.member_id is not None]
        if len(people) != len(set(people)):
            raise ValueError("한 사람은 한 자리만 맡을 수 있습니다")
        return self


# ---------- 화면에 돌려주는 값 ----------

# 글마다 팀장과 자리를 붙여서 돌려준다. me는 지금 로그인한 회원이다.
def posts_info(db: Session, posts: list[Post], me: Member) -> list[dict]:
    slots = db.exec(select(Slot).where(Slot.post_id.in_([p.id for p in posts]))).all()
    slots = sorted(slots, key=lambda s: (SLOT_ORDER.index(s.session), s.slot_no))

    # 글에 나오는 회원의 정보를 한 번씩만 찾아 둔다
    ids = {p.leader_id for p in posts} | {s.member_id for s in slots if s.member_id}
    people = {m.id: member_info(db, m) for m in db.exec(select(Member).where(Member.id.in_(ids))).all()}

    # 내가 지원하고 결과를 기다리는 자리. {자리 번호: 지원 번호}
    mine = select(Application).where(Application.applicant_id == me.id, Application.status == "pending")
    my_applications = {a.slot_id: a.id for a in db.exec(mine).all()}

    return [
        {
            "id": post.id,
            "song": post.song,
            "artist": post.artist,
            "song_alias": post.song_alias,  # 적지 않았으면 null
            "artist_alias": post.artist_alias,
            "comment": post.comment,
            "leader": people[post.leader_id],
            "slots": [
                {
                    "id": slot.id,
                    "session": slot.session,
                    "slot_no": slot.slot_no,
                    "member": people.get(slot.member_id),  # 구하는 중이면 null
                    "my_application_id": my_applications.get(slot.id),  # 지원하지 않았으면 null
                }
                for slot in slots
                if slot.post_id == post.id
            ],
        }
        for post in posts
    ]


# ---------- API ----------

# 글 목록. 빈 자리가 하나라도 있으면 open(구인 중), 모두 찼으면 closed(구인 완료)
@router.get("/posts")
def list_posts(
    sort: Literal["latest", "oldest"] = "latest",
    session: Literal[SESSIONS] | None = None,
    db: Session = Depends(get_db),
    me: Member = Depends(get_current_member),
):
    order = Post.id.desc() if sort == "latest" else Post.id.asc()  # 번호가 클수록 나중에 쓴 글
    query = select(Post).order_by(order)
    if session:  # 그 악기를 아직 구하는 글만 고른다
        wanted = select(Slot.post_id).where(Slot.session == session, Slot.member_id.is_(None))
        query = query.where(Post.id.in_(wanted))

    result = {"open": [], "closed": []}
    for post in posts_info(db, db.exec(query).all(), me):
        is_open = any(slot["member"] is None for slot in post["slots"])
        result["open" if is_open else "closed"].append(post)
    return result


# 글 등록. 로그인한 회원이 팀장이 되고, 팀장도 꼭 한 자리를 맡는다.
@router.post("/posts", status_code=201)
def create_post(
    data: PostInput,
    db: Session = Depends(get_db),
    me: Member = Depends(get_current_member),
):
    if all(slot.member_id != me.id for slot in data.slots):
        raise HTTPException(422, "팀장도 한 자리를 맡아야 합니다")
    for slot in data.slots:
        if slot.member_id is not None and db.get(Member, slot.member_id) is None:
            raise HTTPException(422, "없는 회원을 골랐습니다")

    post = Post(
        leader_id=me.id,
        song=data.song,
        artist=data.artist,
        song_alias=data.song_alias,
        artist_alias=data.artist_alias,
        comment=data.comment,
    )
    db.add(post)
    db.flush()  # 글 번호(post.id)를 먼저 받는다
    for slot in data.slots:
        db.add(Slot(post_id=post.id, session=slot.session, slot_no=slot.slot_no, member_id=slot.member_id))
    db.commit()  # 글과 자리를 한꺼번에 저장한다
    return posts_info(db, [post], me)[0]
