# 이미 만든 개발용 DB(session.db)를 지금의 models.py에 맞게 고치는 파일.
# 서버를 끄고 실행한다: python update_db.py
# 저장된 내용은 그대로 남고, 이미 고친 DB에 다시 실행해도 괜찮다.
import sqlite3

from sqlalchemy.schema import CreateTable

from database import DB_FILE, engine
from models import Notification


# 알림 표에 '참여 취소'(removed)도 저장할 수 있게 한다
def allow_removed(db) -> bool:
    table = db.execute("SELECT sql FROM sqlite_master WHERE name = 'notification'").fetchone()[0]
    if "'removed'" in table:
        return False
    # SQLite는 표의 조건을 바꿀 수 없어서, 새 표를 만들어 내용을 옮긴다
    columns = "id, member_id, type, song, artist, leader_id, created_at"
    db.execute("ALTER TABLE notification RENAME TO old_notification")
    db.execute(str(CreateTable(Notification.__table__).compile(engine)))
    db.execute(f"INSERT INTO notification ({columns}) SELECT {columns} FROM old_notification")
    db.execute("DROP TABLE old_notification")
    return True


# 구인 글 표에 곡과 가수의 '다른 표기' 칸을 넣는다
def add_aliases(db) -> bool:
    columns = [row[1] for row in db.execute("PRAGMA table_info(post)")]
    missing = [name for name in ("song_alias", "artist_alias") if name not in columns]
    for name in missing:
        db.execute(f"ALTER TABLE post ADD COLUMN {name} VARCHAR(100)")
    return bool(missing)


def update_db():
    if not DB_FILE.exists():
        print("아직 DB가 없습니다. 서버를 켜면 새로 만들어집니다.")
        return
    db = sqlite3.connect(DB_FILE, isolation_level=None)  # BEGIN과 COMMIT을 직접 적는다
    try:
        db.execute("BEGIN IMMEDIATE")
        changes = [allow_removed(db), add_aliases(db)]
        db.execute("COMMIT")
        print("DB를 고쳤습니다." if any(changes) else "이미 고친 DB입니다.")
    finally:
        db.close()  # 중간에 실패했으면 바꾸던 내용은 모두 취소된다


if __name__ == "__main__":
    update_db()
