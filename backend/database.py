# DB에 연결하는 파일
from pathlib import Path

from sqlalchemy import event
from sqlmodel import Session, SQLModel, create_engine

DB_FILE = Path(__file__).parent / "session.db"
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
