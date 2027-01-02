# 서버의 시작점. 기능마다 나눈 파일을 여기서 모은다.
from fastapi import FastAPI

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
