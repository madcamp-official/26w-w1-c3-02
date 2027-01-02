# 연주 영상 파일 API: 올리기, 보기. 파일은 uploads 폴더에, 그 주소는 member.video_url에 저장한다.
import re
import secrets
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import FileResponse
from sqlmodel import Session

from auth import get_current_member
from database import get_db
from models import Member

router = APIRouter(prefix="/api")

UPLOAD_DIR = Path(__file__).parent / "uploads"
VIDEO_PATH = "/api/videos/"  # 올린 영상의 주소는 이렇게 시작한다
FILE_TYPES = {"video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm"}
MAX_SIZE = 2 * 1024**3  # 2GB. 휴대폰으로 찍은 10분짜리 FHD 영상이 들어가는 크기


# 더는 쓰지 않는 영상 파일을 지운다. 링크(https://)이거나 비어 있으면 지울 파일이 없다.
def delete_video(video_url: str | None):
    if video_url and video_url.startswith(VIDEO_PATH):
        try:
            (UPLOAD_DIR / video_url.removeprefix(VIDEO_PATH)).unlink(missing_ok=True)
        except OSError:  # Windows에서는 누가 보고 있는 파일을 지울 수 없다. 파일만 남고 화면에는 나오지 않는다.
            pass


# 내 연주 영상 올리기. 영상이 크므로 조금씩 받아서 바로 파일에 적는다.
@router.post("/me/video")
async def upload_video(request: Request, db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    file_type = FILE_TYPES.get(request.headers.get("content-type", ""))
    if file_type is None:
        raise HTTPException(415, "mp4, mov, webm 영상만 올릴 수 있습니다")
    db.commit()  # 올리는 몇 분 동안 DB 연결을 붙잡고 있지 않게 돌려준다

    UPLOAD_DIR.mkdir(exist_ok=True)
    name = f"{secrets.token_hex(16)}.{file_type}"  # 올린 사람의 파일 이름은 쓰지 않는다
    temp = UPLOAD_DIR / f"{name}.part"  # 다 받기 전까지 쓰는 이름
    size = 0
    try:
        with temp.open("wb") as file:
            async for chunk in request.stream():
                size += len(chunk)
                if size > MAX_SIZE:
                    raise HTTPException(413, "영상은 2GB까지 올릴 수 있습니다")
                file.write(chunk)
        if size == 0:
            raise HTTPException(422, "빈 파일입니다")
        temp.rename(UPLOAD_DIR / name)
    finally:
        temp.unlink(missing_ok=True)  # 중간에 멈췄으면 받던 파일을 지운다

    old = me.video_url
    me.video_url = VIDEO_PATH + name
    db.add(me)
    db.commit()
    delete_video(old)
    return {"video_url": me.video_url}


# 올린 영상 보기. 로그인한 회원만 볼 수 있다.
@router.get("/videos/{name}")
def get_video(name: str, me: Member = Depends(get_current_member)):
    file = UPLOAD_DIR / name
    if not re.fullmatch(r"[0-9a-f]{32}\.(mp4|mov|webm)", name) or not file.exists():
        raise HTTPException(404, "없는 영상입니다")
    # mov도 mp4라고 알려야 브라우저가 내려받지 않고 바로 재생한다
    media_type = "video/webm" if name.endswith("webm") else "video/mp4"
    return FileResponse(file, media_type=media_type, headers={"X-Content-Type-Options": "nosniff"})
