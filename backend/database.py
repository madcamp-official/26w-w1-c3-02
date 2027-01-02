# DB에 연결하는 파일
import os
from pathlib import Path

from sqlalchemy import event
from sqlmodel import Session, SQLModel, create_engine

ON_RENDER = bool(os.environ.get("RENDER"))  # 배포한 서버(Render)인지. Render가 이 값을 알아서 넣어 준다

# 배포한 서버는 쉬다가 다시 켜질 때 파일이 지워지므로, 아래 두 값이 없으면 켜지 않는다
for name in ("DATABASE_URL", "SECRET_KEY"):
    if ON_RENDER and not os.environ.get(name):
        raise RuntimeError(f"Render의 Environment에 {name}를 넣어 주세요")

DB_FILE = Path(__file__).parent / "session.db"
DATABASE_URL = os.environ.get("DATABASE_URL")

if DATABASE_URL:  # 배포용 PostgreSQL (Neon)
    engine = create_engine(
        DATABASE_URL.strip().replace("postgresql://", "postgresql+psycopg://", 1),
        pool_pre_ping=True,  # Neon이 쉬는 동안 끊긴 연결이면 새로 연결한다
        connect_args={"prepare_threshold": None},  # Neon의 pooler 주소로 연결해도 오류가 나지 않게 한다
    )
else:  # 내 컴퓨터에서는 session.db 파일
    engine = create_engine(f"sqlite:///{DB_FILE}", connect_args={"check_same_thread": False})

    # SQLite는 표 사이의 연결(FK)을 지키는 기능이 꺼져 있어서, 연결할 때마다 켠다
    @event.listens_for(engine, "connect")
    def turn_on_foreign_keys(connection, _):
        connection.execute("PRAGMA foreign_keys=ON")


def create_tables():
    SQLModel.metadata.create_all(engine)


# API 함수가 DB를 쓸 때마다 연결을 하나 빌려준다
def get_db():
    with Session(engine) as db:
        yield db
