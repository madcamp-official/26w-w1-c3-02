# 비밀번호와 로그인 상태를 다루는 파일
import hashlib
import hmac
import os
import secrets
from pathlib import Path

from fastapi import Depends, HTTPException, Request
from sqlmodel import Session

from database import get_db
from models import Member


# 비밀번호를 알아볼 수 없는 글자로 바꾼다. salt는 사람마다 다른 임의의 값이다.
def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    key = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)
    return f"{salt.hex()}${key.hex()}"


def check_password(password: str, saved: str) -> bool:
    salt, key = saved.split("$")
    new_key = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), n=2**14, r=8, p=1)
    return hmac.compare_digest(new_key.hex(), key)


# 쿠키를 가짜로 만들지 못하게 서명할 때 쓰는 비밀 값.
# 내 컴퓨터에서는 처음 켤 때 secret.key 파일로 만들어 두고 계속 쓴다.
def get_secret_key() -> str:
    if os.environ.get("SECRET_KEY"):
        return os.environ["SECRET_KEY"]
    file = Path(__file__).parent / "secret.key"
    if not file.exists():
        file.write_text(secrets.token_hex(32))
    return file.read_text()


# 지금 로그인한 회원. 로그인하지 않았으면 401로 답한다.
def get_current_member(request: Request, db: Session = Depends(get_db)) -> Member:
    member_id = request.session.get("member_id")
    member = db.get(Member, member_id) if member_id else None
    if member is None:
        raise HTTPException(401, "로그인이 필요합니다")
    return member
