# 개발할 때 쓰는 가짜 회원을 넣는 파일. 실행: python seed.py
# 여러 번 실행해도 이미 있는 회원은 건너뛴다. 장르가 비어 있으면 장르만 채운다.
# 비밀번호가 공개되어 있으니 실제로 배포한 DB에는 실행하지 않는다.
from sqlmodel import Session, select

from auth import hash_password
from database import create_tables, engine
from models import Member, MemberGenre, MemberSession, MemberVideo

PASSWORD = "123456"  # 가짜 회원 모두 같은 비밀번호

# 연주 영상 버튼을 확인할 때 쓰는 주소. 진짜 영상이 아니라 예시용 사이트다.
VIDEO = "https://example.com/"

# 이름, 이메일, 희망 세션, 좋아하는 장르, 하고 싶은 말, 연주 영상 링크
MEMBERS = [
    ("김하늘", "sky@example.com", ["guitar", "bass"], ["rock", "metal"], "주말 연습을 좋아해요.", None),
    ("박유나", "yuna@example.com", ["drum"], ["indie", "pop", "kpop"], None, None),
    ("이서준", "seojun@example.com", ["vocal"], ["ballad", "rnb"], "고음 자신 있어요. 발라드도 환영!", None),
    ("정다은", "daeun@example.com", ["keyboard", "vocal"], ["ballad", "pop"], None, None),
    ("최도윤", "doyun@example.com", ["bass"], ["rock", "jazz"], "록 좋아해요.", None),
    ("한지우", "jiwoo@example.com", ["guitar", "vocal"], ["rock", "indie"], "잘 부탁해요.", None),
    ("김철수", "chulsoo@example.com", ["vocal", "keyboard"], ["ballad"], "안녕하세요", None),
    ("강민재", "minjae@example.com", ["drum", "bass"], ["rock", "metal", "punk", "rnb"], "리듬 파트는 다 좋아해요.", VIDEO),
    ("고은별", "eunbyeol@example.com", ["vocal", "keyboard"], ["ballad", "pop", "jazz", "rnb"], "건반 치면서 노래도 할 수 있어요.", VIDEO),
    ("남태윤", "taeyun@example.com", ["guitar"], ["metal"], None, VIDEO),
    ("류시현", "sihyun@example.com", ["guitar", "drum", "keyboard"], ["rock", "kpop", "jpop", "etc"], "필요한 자리 어디든 들어갈게요!", None),
    ("문가람", "garam@example.com", ["guitar", "bass"], ["rock", "jazz"], "평일 저녁에 연습할 수 있어요.", None),
    ("배소율", "soyul@example.com", ["keyboard"], ["jazz", "rnb"], "재즈랑 시티팝 좋아해요.", VIDEO),
    ("서지안", "jian@example.com", ["drum"], ["metal", "ballad"], "메탈부터 발라드까지 다 해 보고 싶어요.", None),
    ("송하린", "harin@example.com", ["bass"], ["indie"], None, None),
    ("안도현", "dohyun@example.com", ["vocal", "guitar"], ["rock", "jpop"], "기타 치면서 노래하는 곡이면 더 좋아요.", None),
    ("임하준", "hajun@example.com", ["drum"], ["punk"], None, None),
    ("황유진", "yujin@example.com", ["bass"], ["indie", "kpop", "pop"], "밴드는 처음이지만 열심히 할게요.", None),
]


# 장르가 비어 있는 회원에게만 장르를 넣는다. 장르 기능이 생기기 전에 만든 가짜 회원도 채워진다.
def add_genres(db, member, genres):
    if db.exec(select(MemberGenre).where(MemberGenre.member_id == member.id)).first():
        return
    for genre in genres:
        db.add(MemberGenre(member_id=member.id, genre=genre))


def add_members():
    create_tables()
    with Session(engine) as db:
        for name, email, sessions, genres, message, video_url in MEMBERS:
            old = db.exec(select(Member).where(Member.email == email)).first()
            if old:
                add_genres(db, old, genres)
                print(f"건너뜀: {name} (이미 있음)")
                continue
            member = Member(name=name, email=email, password_hash=hash_password(PASSWORD), message=message)
            db.add(member)
            db.flush()  # 회원 번호(member.id)를 먼저 받는다
            for session in sessions:
                db.add(MemberSession(member_id=member.id, session=session))
            add_genres(db, member, genres)
            if video_url:
                db.add(MemberVideo(member_id=member.id, url=video_url))
            print(f"추가함: {name}")
        db.commit()


if __name__ == "__main__":
    add_members()
