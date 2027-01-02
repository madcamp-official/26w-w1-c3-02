# 연주 영상 API: 파일 올리기, 링크 적기, 지우기, 보기.
# 정보는 member_video 표에, 파일은 uploads 폴더에 저장한다.
import re
import secrets
from pathlib import Path
from urllib.parse import unquote

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import FileResponse
from pydantic import BaseModel
from sqlmodel import Session, select

from auth import get_current_member
from database import ON_RENDER, get_db
from members import MAX_COUNT, VideoUrl, my_video_info
from models import Member, MemberVideo

router = APIRouter(prefix="/api")

UPLOAD_DIR = Path(__file__).parent / "uploads"
FILE_TYPES = {"video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm"}
GB = 1024**3
MAX_SIZE = 2 * GB  # 파일 하나. 휴대폰으로 찍은 10분짜리 FHD 영상이 들어가는 크기
MAX_TOTAL = 5 * GB  # 한 사람의 파일을 모두 더한 크기


class LinkInput(BaseModel):
    url: VideoUrl


# 개수가 다 찼으면 막고, 아니면 지금까지 올린 파일의 크기를 더해서 돌려준다
def check_room(db: Session, member_id: int) -> int:
    db.get(Member, member_id, with_for_update=True)  # 배포용 DB에서 동시에 올려도 제한을 넘지 않게 잠근다
    sizes = db.exec(select(MemberVideo.size).where(MemberVideo.member_id == member_id)).all()
    if len(sizes) >= MAX_COUNT:
        raise HTTPException(409, f"연주 영상은 {MAX_COUNT}개까지 올릴 수 있습니다")
    return sum(size or 0 for size in sizes)


def add_video(db: Session, video: MemberVideo) -> dict:
    db.add(video)
    db.commit()
    return my_video_info(video)


# 링크와 파일 올리기는 async로 만들어서, 제한을 확인하고 저장하는 사이에 다른 요청이 끼어들지 못한다

# 링크 적기
@router.post("/me/videos/link", status_code=201)
async def add_link(data: LinkInput, db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    if data.url is None:
        raise HTTPException(422, "주소를 적어 주세요")
    check_room(db, me.id)
    return add_video(db, MemberVideo(member_id=me.id, url=data.url))


# 파일 올리기. 영상이 크므로 조금씩 받아서 바로 파일에 적는다.
@router.post("/me/videos/file", status_code=201)
async def add_file(request: Request, db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    if ON_RENDER:  # Render는 다시 켜질 때 올린 파일을 지운다
        raise HTTPException(403, "지금은 영상 링크만 올릴 수 있습니다")
    file_type = FILE_TYPES.get(request.headers.get("content-type", ""))
    if file_type is None:
        raise HTTPException(415, "mp4, mov, webm 영상만 올릴 수 있습니다")
    title = unquote(request.headers.get("x-file-name", ""))[:100] or None  # 내 화면에만 보여줄 파일 이름
    member_id = me.id
    used = check_room(db, member_id)
    db.commit()  # 올리는 몇 분 동안 DB 연결을 붙잡고 있지 않게 돌려준다

    UPLOAD_DIR.mkdir(exist_ok=True)
    name = f"{secrets.token_hex(16)}.{file_type}"  # 저장할 때는 올린 사람의 파일 이름을 쓰지 않는다
    temp = UPLOAD_DIR / f"{name}.part"  # 다 받기 전까지 쓰는 이름
    size = 0
    try:
        with temp.open("wb") as file:
            async for chunk in request.stream():
                size += len(chunk)
                if size > MAX_SIZE:
                    raise HTTPException(413, f"파일 하나는 {MAX_SIZE // GB}GB까지 올릴 수 있습니다")
                check_total(used + size)
                file.write(chunk)
        if size == 0:
            raise HTTPException(422, "빈 파일입니다")
        check_total(check_room(db, member_id) + size)  # 올리는 동안 다른 영상이 늘었을 수 있다
        temp.rename(UPLOAD_DIR / name)
    finally:
        temp.unlink(missing_ok=True)  # 중간에 멈췄으면 받던 파일을 지운다
    return add_video(db, MemberVideo(member_id=member_id, file_name=name, title=title, size=size))


def check_total(total: int):
    if total > MAX_TOTAL:
        raise HTTPException(409, f"파일은 모두 합쳐 {MAX_TOTAL // GB}GB까지 올릴 수 있습니다")


# 내 영상 지우기. 올린 파일이면 파일도 지운다.
@router.delete("/me/videos/{video_id}", status_code=204)
def delete_video(video_id: int, db: Session = Depends(get_db), me: Member = Depends(get_current_member)):
    video = db.get(MemberVideo, video_id)
    if video is None or video.member_id != me.id:
        raise HTTPException(404, "없는 영상입니다")
    file_name = video.file_name
    db.delete(video)
    db.commit()
    if file_name:
        try:
            (UPLOAD_DIR / file_name).unlink(missing_ok=True)
        except OSError:  # Windows에서는 누가 보고 있는 파일을 지울 수 없다. 파일만 남고 화면에는 나오지 않는다.
            pass


# 올린 영상 보기. 로그인한 회원만 볼 수 있다.
@router.get("/videos/{name}")
def get_video(name: str, me: Member = Depends(get_current_member)):
    file = UPLOAD_DIR / name
    if not re.fullmatch(r"[0-9a-f]{32}\.(mp4|mov|webm)", name) or not file.exists():
        raise HTTPException(404, "없는 영상입니다")
    # mov도 mp4라고 알려야 브라우저가 내려받지 않고 바로 재생한다
    media_type = "video/webm" if name.endswith("webm") else "video/mp4"
    return FileResponse(file, media_type=media_type, headers={"X-Content-Type-Options": "nosniff"})
