# 개발할 때 쓰는 가짜 회원을 넣는 파일. 실행: python seed.py
# 여러 번 실행해도 이미 있는 회원은 건너뛴다.
# 비밀번호가 공개되어 있으니 실제로 배포한 DB에는 실행하지 않는다.
from sqlmodel import Session, select

from auth import hash_password
from database import create_tables, engine
from models import Member, MemberSession

PASSWORD = "123456"  # 가짜 회원 모두 같은 비밀번호

# 이름, 이메일, 희망 세션, 하고 싶은 말
MEMBERS = [
    ("김하늘", "sky@example.com", ["guitar", "bass"], "주말 연습을 좋아해요."),
    ("박유나", "yuna@example.com", ["drum"], None),
    ("이서준", "seojun@example.com", ["vocal"], "고음 자신 있어요. 발라드도 환영!"),
    ("정다은", "daeun@example.com", ["keyboard", "vocal"], None),
    ("최도윤", "doyun@example.com", ["bass"], "록 좋아해요."),
    ("한지우", "jiwoo@example.com", ["guitar", "vocal"], "잘 부탁해요."),   
    ("김철수", "chulsoo@example.com", ["vocal", "keyboard"], "안녕하세요"),
]


def add_members():
    create_tables()
    with Session(engine) as db:
        for name, email, sessions, message in MEMBERS:
            if db.exec(select(Member).where(Member.email == email)).first():
                print(f"건너뜀: {name} (이미 있음)")
                continue
            member = Member(name=name, email=email, password_hash=hash_password(PASSWORD), message=message)
            db.add(member)
            db.flush()  # 회원 번호(member.id)를 먼저 받는다
            for session in sessions:
                db.add(MemberSession(member_id=member.id, session=session))
            print(f"추가함: {name}")
        db.commit()


if __name__ == "__main__":
    add_members()
