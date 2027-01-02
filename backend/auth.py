# 비밀번호와 로그인 상태를 다루는 파일
import hashlib
import hmac
import os
import secrets
import time
from pathlib import Path

from fastapi import Depends, HTTPException, Request, Response
from itsdangerous import BadData, URLSafeTimedSerializer
from sqlmodel import Session

from database import ON_RENDER, get_db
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


COOKIE = "login"
KEEP_SECONDS = 60 * 60 * 24 * 30  # 로그인 상태 유지를 체크했을 때: 30일
IDLE_SECONDS = 60 * 60 * 2  # 체크하지 않았을 때: 2시간 동안 쓰지 않으면 로그아웃
signer = URLSafeTimedSerializer(get_secret_key(), salt="member-login")


# 쿠키에 회원 번호와 유지 여부를 서명해서 남긴다. 쿠키에 기한을 적지 않으면 브라우저를 닫을 때 지워진다.
# 크롬 설정에 따라 닫아도 쿠키가 되살아날 수 있어서, 2시간 규칙은 서버가 따로 확인한다.
def save_login(response: Response, member_id: int, keep: bool):
    max_age = KEEP_SECONDS if keep else None
    value = signer.dumps([member_id, keep])
    # secure: 배포한 사이트에서는 https일 때만 쿠키를 보낸다
    response.set_cookie(COOKIE, value, max_age=max_age, httponly=True, samesite="lax", secure=ON_RENDER)


def clear_login(response: Response):
    response.delete_cookie(COOKIE, httponly=True, samesite="lax", secure=ON_RENDER)


# 지금 로그인한 회원. 로그인하지 않았으면 401로 답한다.
def get_current_member(request: Request, response: Response, db: Session = Depends(get_db)) -> Member:
    try:
        cookie = request.cookies.get(COOKIE, "")
        (member_id, keep), saved_at = signer.loads(cookie, max_age=KEEP_SECONDS, return_timestamp=True)
    except BadData:  # 쿠키가 없거나, 가짜이거나, 30일이 지났다
        raise HTTPException(401, "로그인이 필요합니다")
    unused = time.time() - saved_at.timestamp()
    member = db.get(Member, member_id)
    if member is None or (not keep and unused > IDLE_SECONDS):
        raise HTTPException(401, "로그인이 필요합니다")
    if not keep and unused > 60:  # 쓰고 있으면 쿠키를 새로 남겨 2시간을 다시 센다
        save_login(response, member_id, keep)
    return member
