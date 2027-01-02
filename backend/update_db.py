# 이미 만든 개발용 DB(session.db)에 '참여 취소' 알림도 저장할 수 있게 고치는 파일.
# 서버를 끄고 한 번만 실행한다: python update_db.py
# 저장된 내용은 그대로 남고, 이미 고친 DB에 다시 실행해도 괜찮다.
import sqlite3

from sqlalchemy.schema import CreateTable

from database import DB_FILE, engine
from models import Notification


def update_db():
    if not DB_FILE.exists():
        print("아직 DB가 없습니다. 서버를 켜면 새로 만들어집니다.")
        return
    db = sqlite3.connect(DB_FILE, isolation_level=None)  # BEGIN과 COMMIT을 직접 적는다
    try:
        table = db.execute("SELECT sql FROM sqlite_master WHERE name = 'notification'").fetchone()
        if table is None or "'removed'" in table[0]:
            print("이미 고친 DB입니다.")
            return
        # SQLite는 표의 조건을 바꿀 수 없어서, 새 표를 만들어 내용을 옮긴다
        columns = "id, member_id, type, song, artist, leader_id, created_at"
        db.execute("BEGIN IMMEDIATE")
        db.execute("ALTER TABLE notification RENAME TO old_notification")
        db.execute(str(CreateTable(Notification.__table__).compile(engine)))
        db.execute(f"INSERT INTO notification ({columns}) SELECT {columns} FROM old_notification")
        db.execute("DROP TABLE old_notification")
        db.execute("COMMIT")
        print("DB를 고쳤습니다.")
    finally:
        db.close()  # 중간에 실패했으면 바꾸던 내용은 모두 취소된다


if __name__ == "__main__":
    update_db()
