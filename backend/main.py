# 서버의 시작점. 기능마다 나눈 파일을 여기서 모은다.
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse

import applications
import members
import mypage
import posts
import videos
from database import create_tables

app = FastAPI(title="합주 세션 구인 사이트 API")

create_tables()

app.include_router(members.router)
app.include_router(posts.router)
app.include_router(applications.router)
app.include_router(mypage.router)
app.include_router(videos.router)

# 배포할 때는 서버가 화면도 보낸다. 화면을 빌드하면(npm run build) 이 폴더가 생긴다.
# 개발할 때는 Vite(5173번)가 화면을 보여주므로 쓰지 않는다.
SCREEN_DIR = Path(__file__).parent.parent / "frontend" / "dist"


# API가 아닌 주소는 모두 여기로 온다. 있는 파일이면 그 파일을, /posts 같은 화면 주소면 index.html을 보낸다.
@app.get("/{path:path}", include_in_schema=False)
def get_screen(path: str):
    file = (SCREEN_DIR / path).resolve()
    if path.startswith("api/") or not SCREEN_DIR.exists():
        raise HTTPException(404, "없는 주소입니다")
    if file.is_file() and file.is_relative_to(SCREEN_DIR.resolve()):  # 폴더 밖의 파일은 보내지 않는다
        return FileResponse(file)
    # 새로 배포하면 바로 새 화면이 보이도록, 쓸 때마다 바뀌었는지 확인하게 한다
    return FileResponse(SCREEN_DIR / "index.html", headers={"Cache-Control": "no-cache"})
