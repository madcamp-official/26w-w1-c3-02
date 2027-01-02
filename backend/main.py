# 서버의 시작점. 기능마다 나눈 파일을 여기서 모은다.
from fastapi import FastAPI
from starlette.middleware.sessions import SessionMiddleware

import applications
import members
import mypage
import posts
import videos
from auth import get_secret_key
from database import create_tables

app = FastAPI(title="합주 세션 구인 사이트 API")

# 로그인 쿠키. 30일 동안 유지된다.
app.add_middleware(SessionMiddleware, secret_key=get_secret_key(), max_age=60 * 60 * 24 * 30)

create_tables()

app.include_router(members.router)
app.include_router(posts.router)
app.include_router(applications.router)
app.include_router(mypage.router)
app.include_router(videos.router)
