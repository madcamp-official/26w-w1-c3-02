# 26w-w1-c3-02

## 공통과제 I : 웹 기반 프로젝트 (2인 1팀)

**목적:** 공통 과제를 함께 수행하며 웹 개발의 전체 흐름을 빠르게 익히고 협업에 적응하기

**결과물:** 기획부터 배포까지 완료된 웹 서비스와 관련 문서 일체

---

## 팀원

| 이름 | 학교 | GitHub | 역할 |
|---|---|---|---|
| 노주희 | 고려대학교 | https://github.com/torchroh |  |
| 이호경 | KAIST | https://github.com/Sm1t0921 |  |

---

## 기획안

- **서비스 이름:** LetsPlay
- **주제:** 대규모 밴드의 곡별 합주 세션 구인 사이트
- **목적:** 인원이 많은 밴드에서 곡마다 필요한 세션(보컬, 기타, 드럼, 건반, 베이스)을 모집하고, 지원과 수락을 한곳에서 처리하기
- **핵심 기능:**
  - 곡별 구인 글 등록: 필요한 세션을 고르고, 이미 구한 자리는 회원 이름으로 채우기
  - 빈 자리에 지원하고 마이페이지에서 지원을 취소하거나 결과 알림 받기
  - 팀장이 지원자를 수락하거나 거절하기: 모든 자리가 차면 구인 완료로 자동 이동
  - 회원 목록에서 세션별로 회원을 찾아보고 연주 영상 보기
- **예상 사용자:** 곡마다 팀을 새로 꾸리는 대규모 밴드의 구성원 (구인 글을 올리는 팀장, 빈 자리에 지원하는 지원자)
- **팀원별 역할:**


### 개발 일정

| 날짜 | 목표 |
|---|---|
| Day 1 | (12/31) 기획, 개발 환경 설치, React와 FastAPI 연습 |
| Day 2 | (1/1) 기능 명세서, IA 및 화면 설계서, DB 스키마, API 문서 초안, 회원가입과 로그인, 개발 환경 구축 |
| Day 3 | (1/2) 구인 글 등록과 목록, 이름 블록, 지원하기 |
| Day 4 | (1/3) 마이페이지: 지원 현황, 수락과 거절, 지원 취소, 알림, 글 삭제 |
| Day 5 | (1/4) 내 정보 수정, 전체 기능 점검, 배포 |
| Day 6 | (1/5) 홈 화면과 전체 디자인 |
| Day 7 | (1/6) 오류 수정, 제출 문서 정리 |

---

## 기능 명세서

| 기능 | 설명 | 우선순위 |
|---|---|---|
| 홈과 상단 메뉴 | 로고와 공연 무대 그림을 보고, 모든 화면에 고정된 로고와 메뉴로 원하는 페이지에 이동. 내 이름을 누르면 마이페이지로 이동 | 필수 |
| 회원가입 | 이름, 이메일, 비밀번호(숫자 6자리), 희망 세션, 좋아하는 장르, 하고 싶은 말(선택), 연주 영상(선택)으로 계정 만들기. 이메일 인증은 하지 않음 | 필수 |
| 로그인과 로그아웃 | 이메일과 비밀번호로 로그인. 브라우저를 닫거나 2시간 동안 쓰지 않으면 로그아웃되고, ‘로그인 상태 유지’를 체크하면 30일 동안 유지. 구인 글 보기와 지원은 로그인해야 가능 | 필수 |
| 구인 글 목록 | 어떤 곡에 어떤 자리가 비었는지 보기. 위쪽은 구인 중, 아래쪽은 구인 완료 | 필수 |
| 목록 정렬 | 최신순, 오래된순, 구인 악기별로 보기. 악기를 고르면 그 악기를 구하는 글만 표시 | 필수 |
| 구인 글 검색 | 곡, 가수, 팀장, 참여자 이름으로 글 찾기. 글쓴이가 적은 다른 표기(예: Radiohead의 라디오헤드)로도 찾음. 구인 중과 구인 완료 모두에서 찾고, 일부만 적어도 됨 | 필수 |
| 이름 블록 | 회원 이름에 커서를 올리면 이름, 희망 세션, 좋아하는 장르, 하고 싶은 말, 연주 영상 표시 | 필수 |
| 회원 목록 | 회원의 이름, 희망 세션, 좋아하는 장르, 하고 싶은 말, 연주 영상을 가나다순으로 보기. 세션별로 추리거나 이름으로 검색할 수 있고, 홈에서 멤버를 누르면 그 세션의 회원이 나옴 | 필수 |
| 구인 글 등록 | 곡, 가수, 다른 표기(선택), 필요한 세션, 멘트를 적어 글 올리기 | 필수 |
| 사람 고르기 | 이미 구한 자리에 가입한 회원을 골라 넣기. 팀장은 반드시 한 자리를 맡고, 한 글에서 한 사람은 한 자리만 맡을 수 있음 | 필수 |
| 지원하기 | 곡, 가수, 팀장, 세션을 한 번 더 확인하고 빈 자리에 지원. 희망 세션이 아니어도 되고, 거절된 자리에 다시 지원 가능. 같은 곡에는 한 세션만 지원할 수 있고, 다른 세션에 지원하려면 먼저 취소 | 필수 |
| 지원 취소 | 결과가 나오기 전에 지원을 취소 | 필수 |
| 수락과 거절 | 내 글에 온 지원을 수락하거나 거절. 한 명을 수락하면 같은 자리의 다른 지원자는 자동 거절. 수락/거절한 내역을 보고 X로 지우기 | 필수 |
| 구인 완료 처리 | 모든 자리가 구해진 글을 어둡게 바꾸고 구인 완료 쪽으로 이동 | 필수 |
| 내 정보 | 마이페이지에서 내 정보를 보고, 좋아하는 장르와 하고 싶은 말 수정 | 필수 |
| 연주 영상 | 마이페이지에서 영상 파일(mp4, mov, webm)이나 링크를 합쳐 5개까지 올리고 지우기. 파일 하나는 10분, 2GB까지, 모두 합쳐 5GB까지. 배포한 사이트에서는 링크만 가능 | 필수 |
| 내 글과 내 지원 | 내가 올린 글의 지원 현황과 내가 지원한 글을 한곳에서 보기 | 필수 |
| 참가자 편집 | 팀장이 내 글의 참가자를 내보내기. 자리는 다시 구하는 중이 되고, 내보낸 사람에게 알림이 감. 팀장 본인은 내보낼 수 없음 | 필수 |
| 알림 | 내 지원의 결과와 참여 취소를 마이페이지에서 확인하고 X로 지우기 | 필수 |
| 안 읽은 알림 표시 | 아직 보지 않은 알림과 내 글에 온 새 지원의 개수를 상단 메뉴의 내 이름 옆에 표시. 화면을 옮기거나 탭으로 돌아올 때 새로 세고, 마이페이지를 열면 모두 본 것이 됨 | 필수 |
| 내 구인 글 삭제 | 내가 올린 글을 마이페이지에서 삭제 | 필수 |
| 구인 글 수정 | 올린 글의 내용을 고치기 | 선택 |
| 비밀번호 변경 | 마이페이지에서 새 비밀번호로 바꾸기 | 선택 |
| 초대 코드 | 밴드의 초대 코드를 아는 사람만 가입하기 | 선택 |
| 메일로 비밀번호 찾기 | 잊어버린 비밀번호를 메일로 다시 정하기 | 선택 |
| 합주 일정 | 달력에서 합주 시간을 예약하기 | 선택 |

---

## IA 및 화면 설계서

### 서비스 구조 (IA)

<!-- Figma 링크 또는 이미지 첨부 -->

```mermaid
flowchart TD
  Home["1. 홈"] --> Signup["2. 회원가입"]
  Home --> Login["3. 로그인"]
  Signup -->|가입 완료| Login
  Login -->|로그인 성공| Posts["4. 세션 구인 글"]
  Posts -->|새로 만들기| New["5. 세션 구인 글 등록"]
  New -->|등록| Posts
  Posts <-->|상단 메뉴| My["6. 마이페이지"]
  Posts <-->|상단 메뉴| Members["7. 회원 목록"]
  Home -->|무대의 멤버 누르기| Members
```

상단 메뉴는 모든 화면에 고정되어 있고, 로고를 누르면 홈으로, 로그인한 뒤 내 이름을 누르면 마이페이지로 이동합니다. 로그인하지 않고 4, 5, 6, 7번에 들어가면 3. 로그인으로 이동하고, 로그인하면 원래 가려던 화면이 열립니다.

![서비스 구조](docs/images/ia.png)

### 사용자 흐름

![사용자 흐름](docs/images/user-flow.png)

### 페이지별 화면 설계

| 페이지 | 주요 UI 요소 | 사용자 행동 | 비고 |
|---|---|---|---|
| 메인 | 로고, 상단 메뉴(로고, RECRUITING(세션 구인 글), MEMBERS(회원 목록), 회원가입, 로그인), 악기를 연주하는 멤버 5명 | 상단 메뉴로 이동. 멤버를 누르면 그 세션의 회원 목록으로 이동 | `/` · 로그인하면 회원가입과 로그인 대신 ‘OOO님’(마이페이지로 이동, 안 읽은 알림 개수 표시)과 로그아웃 표시 |
| 회원가입 | 이름, 이메일, 비밀번호, 희망 세션 선택 버튼 5개, 좋아하는 장르 선택 버튼 11개, 하고 싶은 말, 연주 영상(파일 올리기, 링크 적기), 가입하기 버튼 | 계정 정보를 적고 희망 세션과 좋아하는 장르를 하나 이상씩 골라 가입 | `/signup` · 하고 싶은 말과 연주 영상은 선택. ‘그 외 장르’는 이름을 직접 적을 수 있음 |
| 로그인 | 이메일, 비밀번호, 로그인 상태 유지 체크 칸, 로그인 버튼, 비밀번호 찾기 버튼 | 이메일과 비밀번호로 로그인 | `/login` · 비밀번호 찾기는 관리자 문의 안내 |
| 세션 구인 글 | 새로 만들기 버튼, 검색창, 악기별 버튼, 정렬 버튼(최신순, 오래된순), 구인 글 블록(팀장, 곡, 가수, 멘트, 세션 자리), 지원하기 버튼 | 검색과 정렬로 글을 추리고, 이름에 커서를 올려 회원 정보를 본 뒤 빈 자리에 지원 | `/posts` · 로그인 필요. 지원하기를 누르면 확인 팝업이 나옴. 구인 완료 글은 아래쪽에 어둡게 표시 |
| 세션 구인 글 등록 | 곡 이름, 가수 이름, 곡과 가수의 다른 표기, 세션 선택 버튼 6개, 자리별 사람 고르기, 멘트, 등록 버튼 | 필요한 세션을 체크하고 자리마다 회원이나 ‘구인 필요’를 골라 등록 | `/posts/new` · 로그인 필요. 기타 1을 체크해야 기타 2 선택 가능 |
| 마이페이지 | 내 정보와 수정 버튼, 연주 영상(파일 올리기, 링크 적기, 지우기), 내가 올린 구인 글과 지원 현황(참가자 편집, 수락, 거절, 삭제), 수락/거절 내역(X), 내가 지원한 구인 글(취소), 알림(X) | 팀장은 지원자를 수락하거나 거절하고 참가자를 내보내며, 지원자는 결과를 확인하거나 지원을 취소. 연주 영상을 올리거나 지움 | `/mypage` · 로그인 필요 |
| 회원 목록 | 검색창, 세션별 버튼, 회원 수, 회원 블록(이름, 희망 세션, 좋아하는 장르, 하고 싶은 말, 연주 영상 버튼) | 이름을 검색하거나 세션을 골라 회원을 추리고 연주 영상을 봄 | `/members`, `/members?session=vocal` · 로그인 필요 |

**와이어프레임**

기획할 때 그린 그림이라 지금 화면과 다른 부분이 있습니다.

| 홈 | 회원가입 |
|---|---|
| ![홈](docs/images/home.png) | ![회원가입](docs/images/signup.png) |

| 로그인 | 세션 구인 글 |
|---|---|
| ![로그인](docs/images/login.png) | ![세션 구인 글](docs/images/posts.png) |

| 세션 구인 글 등록 | 마이페이지 |
|---|---|
| ![세션 구인 글 등록](docs/images/new-post.png) | ![마이페이지](docs/images/mypage.png) |

---

## DB 스키마

<!-- ERD 이미지 또는 테이블 정의 -->

![ERD](docs/images/erd.png)

### 테이블 목록

| 테이블명 | 설명 |
|---|---|
| member | 회원. 이름, 이메일, 해시로 바꾼 비밀번호, 하고 싶은 말 |
| member_session | 회원의 희망 세션. 한 회원이 여러 개 가능 |
| member_genre | 회원이 좋아하는 장르. 한 회원이 여러 개 가능하고, ‘그 외 장르’(etc)는 직접 적은 이름을 `other_name`에 저장 |
| member_video | 회원의 연주 영상. 링크는 `url`, 올린 파일은 `file_name`에 적고 파일은 서버의 `uploads` 폴더에 저장 |
| post | 구인 글. 글 하나에 곡 하나이며, 글을 올린 사람이 팀장 |
| slot | 구인 글의 자리. `member_id`가 비어 있으면 구하는 중 |
| application | 자리에 대한 지원과 그 상태(대기, 수락, 거절) |
| notification | 지원 결과(수락, 거절)와 참여 취소(removed) 알림 |
| unread | 아직 보지 않은 알림과 내 글에 온 새 지원. 마이페이지를 열면 지움 |

### 주요 테이블 스키마

```sql
-- PostgreSQL 기준
CREATE TABLE member (
  id            INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  name          VARCHAR(20)  NOT NULL,
  email         VARCHAR(254) NOT NULL UNIQUE,   -- 로그인 아이디
  password_hash VARCHAR(255) NOT NULL,
  message       VARCHAR(200),                   -- 하고 싶은 말
  created_at    TIMESTAMPTZ  NOT NULL
);

-- session: vocal, guitar, drum, keyboard, bass
CREATE TABLE member_session (
  member_id INTEGER     NOT NULL REFERENCES member(id) ON DELETE CASCADE,
  session   VARCHAR(10) NOT NULL CHECK (session IN ('vocal', 'guitar', 'drum', 'keyboard', 'bass')),
  PRIMARY KEY (member_id, session)
);

-- genre: rock, indie, metal, punk, ballad, kpop, jpop, pop, jazz, rnb, etc(그 외 장르)
CREATE TABLE member_genre (
  member_id  INTEGER     NOT NULL REFERENCES member(id) ON DELETE CASCADE,
  genre      VARCHAR(10) NOT NULL CHECK (genre IN ('rock', 'indie', 'metal', 'punk', 'ballad', 'kpop', 'jpop', 'pop', 'jazz', 'rnb', 'etc')),
  other_name VARCHAR(30),                       -- '그 외 장르'에 직접 적은 이름
  PRIMARY KEY (member_id, genre),
  CHECK (other_name IS NULL OR genre = 'etc')
);

-- url과 file_name 중 하나만 적는다
CREATE TABLE member_video (
  id         INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  member_id  INTEGER      NOT NULL REFERENCES member(id) ON DELETE CASCADE,
  url        VARCHAR(500),                      -- 영상 링크
  file_name  VARCHAR(50),                       -- 서버에 저장한 파일 이름
  title      VARCHAR(100),                      -- 올린 사람의 파일 이름
  size       BIGINT,                            -- 파일 크기(바이트)
  created_at TIMESTAMPTZ  NOT NULL,
  CHECK ((url IS NULL) <> (file_name IS NULL))
);

CREATE TABLE post (
  id         INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  leader_id  INTEGER     NOT NULL REFERENCES member(id),  -- 글을 올린 팀장
  song       VARCHAR(50) NOT NULL,
  artist     VARCHAR(50) NOT NULL,
  song_alias   VARCHAR(100),                    -- 검색에 쓰는 곡의 다른 표기
  artist_alias VARCHAR(100),                    -- 검색에 쓰는 가수의 다른 표기
  comment    VARCHAR(200),
  created_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE slot (
  id        INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  post_id   INTEGER     NOT NULL REFERENCES post(id) ON DELETE CASCADE,
  session   VARCHAR(10) NOT NULL CHECK (session IN ('vocal', 'guitar', 'drum', 'keyboard', 'bass')),
  slot_no   INTEGER     NOT NULL,                -- 기타 1은 1, 기타 2는 2, 나머지는 1
  member_id INTEGER     REFERENCES member(id),   -- 비어 있으면 구하는 중
  UNIQUE (post_id, session, slot_no),
  CHECK (slot_no = 1 OR (session = 'guitar' AND slot_no = 2))
);

CREATE TABLE application (
  id           INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  slot_id      INTEGER     NOT NULL REFERENCES slot(id) ON DELETE CASCADE,
  applicant_id INTEGER     NOT NULL REFERENCES member(id),
  status       VARCHAR(10) NOT NULL CHECK (status IN ('pending', 'accepted', 'rejected'))
);

-- 같은 사람이 같은 자리에 대기 중인 지원을 두 개 가질 수 없음
CREATE UNIQUE INDEX one_pending ON application (slot_id, applicant_id) WHERE status = 'pending';

CREATE TABLE notification (
  id         INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  member_id  INTEGER     NOT NULL REFERENCES member(id),  -- 알림을 받는 회원
  type       VARCHAR(20) NOT NULL CHECK (type IN ('accepted', 'rejected', 'removed')),
  song       VARCHAR(50) NOT NULL,
  artist     VARCHAR(50) NOT NULL,
  leader_id  INTEGER     NOT NULL REFERENCES member(id),
  created_at TIMESTAMPTZ NOT NULL
);

-- notification_id와 application_id 중 하나만 적는다
CREATE TABLE unread (
  id              INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  member_id       INTEGER NOT NULL REFERENCES member(id) ON DELETE CASCADE,  -- 아직 보지 않은 회원
  notification_id INTEGER REFERENCES notification(id) ON DELETE CASCADE,
  application_id  INTEGER REFERENCES application(id) ON DELETE CASCADE,
  CHECK ((notification_id IS NULL) <> (application_id IS NULL))
);

CREATE INDEX ix_unread_member_id ON unread (member_id);
```

---

## API 문서

| Method | Endpoint | 설명 | 요청 | 응답 | 인증 |
|---|---|---|---|---|---|
| POST | `/api/signup` | 회원가입 | `name`, `email`, `password`, `sessions`, `genres`, (선택) `genre_other`, `message`, `video_urls` | 201 회원 정보 / 409 이미 가입한 이메일 | 불필요 |
| POST | `/api/login` | 로그인 | `email`, `password`, (선택) `keep` | 200 내 정보, 쿠키 설정 / 401 이메일 또는 비밀번호 불일치 | 불필요 |
| POST | `/api/logout` | 로그아웃 | 없음 | 204 | 불필요 |
| GET | `/api/me` | 내 정보 보기 | 없음 | 200 회원 정보와 `email`, 영상마다 `kind`, `title`, `size` | 필요 |
| PATCH | `/api/me` | 내 정보 고치기 | (선택) `message`, `genres`, `genre_other`. 보낸 것만 바꿈 | 200 고친 내 정보 | 필요 |
| POST | `/api/me/videos/link` | 연주 영상 링크 추가 | `url` | 201 `id`, `url`, `kind`, `title`, `size` / 409 이미 5개 | 필요 |
| POST | `/api/me/videos/file` | 연주 영상 파일 올리기 | 영상 파일(JSON 아님), 헤더 `Content-Type`, (선택) `X-File-Name` | 201 링크 추가와 같음 / 403 배포한 사이트 / 409 이미 5개이거나 합계 5GB 초과 / 413 파일이 2GB 초과 / 415 mp4, mov, webm이 아님 | 필요 |
| DELETE | `/api/me/videos/{id}` | 내 연주 영상 지우기 | 없음 | 204 / 404 없는 영상 | 필요 |
| GET | `/api/videos/{파일 이름}` | 올린 영상 보기 | 없음 | 200 영상 파일 / 404 없는 영상 | 필요 |
| GET | `/api/members` | 회원 목록(사람 고르기, 회원 목록 화면) | 없음 | 200 회원 정보 배열, 이름순 | 필요 |
| GET | `/api/posts` | 구인 글 목록 | 쿼리 `sort`(latest, oldest), `session` | 200 `{ open: [...], closed: [...] }` | 필요 |
| POST | `/api/posts` | 구인 글 등록 | `song`, `artist`, (선택) `song_alias`, `artist_alias`, `comment`, `slots`(`session`, `slot_no`, `member_id`) | 201 만든 글 | 필요 |
| DELETE | `/api/posts/{id}` | 내 구인 글 삭제 | 없음 | 204 / 403 내 글이 아님 / 404 없는 글 | 필요 |
| POST | `/api/slots/{id}/applications` | 자리에 지원하기 | 없음 | 201 `id`, `slot_id`, `status` / 403 내 글 / 404 없는 글 / 409 이미 구해졌거나 지원한 자리, 같은 글의 다른 자리에 지원 중이거나 이미 맡은 자리가 있음 | 필요 |
| DELETE | `/api/applications/{id}` | 지원 취소 | 없음 | 204 / 403 내 지원이 아님 / 404 없는 지원 / 409 이미 결과가 나옴 | 필요 |
| POST | `/api/applications/{id}/accept` | 지원 수락 | 없음 | 200 `id`, `slot_id`, `status` / 403 내 글이 아님 / 404 취소된 지원 / 409 이미 결과가 나왔거나, 자리가 찼거나, 지원자가 이 글에서 맡은 자리가 있음 | 필요 |
| POST | `/api/applications/{id}/reject` | 지원 거절 | 없음 | 200 `id`, `slot_id`, `status` / 403 내 글이 아님 / 404 취소된 지원 / 409 이미 결과가 나옴 | 필요 |
| GET | `/api/me/posts` | 내가 올린 글과 지원 현황 | 없음 | 200 글 배열, 글마다 자리 `slots`, 대기 중인 `applications`와 수락/거절한 `decided` | 필요 |
| DELETE | `/api/slots/{id}/member` | 참가자 내보내기 | 없음 | 204 / 403 내 글이 아님 / 404 없는 글 / 409 빈 자리이거나 팀장 본인 | 필요 |
| GET | `/api/me/applications` | 내가 지원한 글 | 없음 | 200 대기 중인 지원 배열 | 필요 |
| GET | `/api/me/notifications` | 내 알림 | 없음 | 200 알림 배열, 최신순 | 필요 |
| DELETE | `/api/me/decisions/{id}` | 수락/거절 내역 지우기 | 없음 | 204 / 403 내 글 아님 / 404 없는 지원 / 409 아직 정하지 않음 | 필요 |
| DELETE | `/api/notifications/{id}` | 알림 지우기 | 없음 | 204 / 404 없는 알림 | 필요 |
| GET | `/api/me/unread` | 아직 보지 않은 알림과 새 지원의 개수 | 없음 | 200 `count` | 필요 |
| DELETE | `/api/me/unread` | 모두 본 것으로 바꾸기 | 없음 | 204 | 필요 |

- 인증은 로그인할 때 받는 쿠키로 합니다. 쿠키는 브라우저를 닫거나 2시간 동안 쓰지 않으면 끝나고, `keep`이 `true`면 30일 동안 남습니다. 로그인하지 않고 ‘필요’인 API를 부르면 401을 돌려줍니다.
- 회원 정보는 `id`, `name`, `sessions`, `genres`, `genre_other`(직접 적은 그 외 장르, 없으면 `null`), `message`, `videos`(영상마다 `id`, `url`)입니다.
- 보낸 값이 조건에 맞지 않으면 422를 돌려줍니다. 401, 403, 404, 409, 413, 415는 `{ "detail": "안내 문구" }`를 함께 보냅니다.

---

## 배포 결과물

- **서비스 URL:** https://letsplay-ub6k.onrender.com
- **시연 영상:** (선택)

### 실행 방법

```bash
# 환경 설정 (Windows, Python과 Node.js 필요. .env 파일은 없어도 됨)
cd backend
py -m venv .venv

# 의존성 설치
.venv\Scripts\python -m pip install -r requirements.txt
cd ..\frontend
npm.cmd install

# 실행 (터미널 1: 서버, 저장소 맨 위 폴더에서)
cd backend
.venv\Scripts\python -m uvicorn main:app --reload

# 실행 (터미널 2: 화면, 저장소 맨 위 폴더에서)
cd frontend
npm.cmd run dev
# 브라우저에서 http://localhost:5173 열기
```

아래 두 가지는 필요할 때만, 서버를 끄고 `backend` 폴더에서 실행합니다. 저장된 내용은 지워지지 않습니다.

```bash
# 새 코드를 받은 뒤, 전에 만든 개발용 DB를 지금 코드에 맞게 고치기
.venv\Scripts\python update_db.py

# 화면 확인용 가짜 회원 넣기
.venv\Scripts\python seed.py
```

### 배포 설정 (Render + Neon)

서버 하나가 API와 화면을 모두 보내고, 데이터는 Neon의 PostgreSQL에 저장합니다. 없는 표는 서버가 켜질 때 만들어집니다. 이미 있는 표의 칸을 바꿨으면 Neon에서 직접 고쳐야 합니다.

| Render 칸 | 값 |
|---|---|
| Language | Python 3 |
| Root Directory | 비워 두기 |
| Build Command | `pip install -r backend/requirements.txt && cd frontend && npm ci --include=dev && npm run build` |
| Start Command | `cd backend && uvicorn main:app --host 0.0.0.0 --port $PORT` |
| 환경 변수 `DATABASE_URL` | Neon에서 복사한 연결 주소 |
| 환경 변수 `SECRET_KEY` | 로그인 쿠키에 서명할 긴 임의의 값 |

- 두 환경 변수는 비밀 값이라 저장소에 올리지 않고 Render에만 적습니다.
- `main`에 push하면 GitHub Actions(`.github/workflows/deploy.yml`)가 화면 빌드와 서버 실행을 확인하고 자동으로 배포합니다. 확인에 실패하면 배포하지 않습니다.
- Render 무료 서버는 다시 켜질 때 올린 파일이 지워지므로, 배포한 사이트에서는 연주 영상을 링크로만 받습니다.

### 기술 스택

| 분류 | 사용 기술 |
|---|---|
| Frontend | React, React Router, Vite, JavaScript |
| Backend | Python, FastAPI, SQLModel, Uvicorn |
| Database | SQLite (개발), PostgreSQL (배포) |
| Deployment | Render, Neon, GitHub Actions |
| 기타 | Git, GitHub, VS Code, Claude Code |

---

## 회고 문서

> [KPT 방법론 참고](https://velog.io/@habwa/%EB%8B%A8%EA%B8%B0-%ED%94%84%EB%A1%9C%EC%A0%9D%ED%8A%B8-%ED%9A%8C%EA%B3%A0-KPT-%EB%B0%A9%EB%B2%95%EB%A1%A0)

### Keep — 잘 된 점, 다음에도 유지할 것

-
-
-

### Problem — 아쉬웠던 점, 개선이 필요한 것

-
-
-

### Try — 다음번에 시도해볼 것

-
-
-

### 팀원별 소감

**팀원 1:**

> 

**팀원 2:**

> 

---

## 참고 자료

- [SDD(스펙 주도 개발) 이해하기](https://news.hada.io/topic?id=21338)
- [Software Design Document Best Practices](https://www.atlassian.com/work-management/project-management/design-document)
- [IA 정보구조도 작성 방법](https://brunch.co.kr/@nyonyo/7)
- [기획자 화면설계서 작성법](https://brunch.co.kr/@soup/10)
- [Figma 와이어프레임 가이드](https://www.figma.com/ko-kr/resource-library/what-is-wireframing/)
- [무료 Figma 와이어프레임 키트](https://www.figma.com/ko-kr/templates/wireframe-kits/)
- [와이어프레임 실전](https://www.elancer.co.kr/blog/view?seq=164)
- [ERD/DB 설계 총정리](https://inpa.tistory.com/entry/DB-%F0%9F%93%9A-%EB%8D%B0%EC%9D%B4%ED%84%B0-%EB%AA%A8%EB%8D%B8%EB%A7%81-%EA%B0%9C%EB%85%90-ERD-%EB%8B%A4%EC%9D%B4%EC%96%B4%EA%B7%B8%EB%9E%A8)
- [API 명세서 작성 가이드라인](https://velog.io/@sebinChu/BackEnd-API-%EB%AA%85%EC%84%B8%EC%84%9C-%EC%9E%91%EC%84%B1-%EA%B0%80%EC%9D%B4%EB%93%9C-%EB%9D%BC%EC%9D%B8)
- [좋은 README 작성하는 방법](https://velog.io/@sabo/good-readme)
- [단기 프로젝트 회고 KPT 방법론](https://velog.io/@habwa/%EB%8B%A8%EA%B8%B0-%ED%94%84%EB%A1%9C%EC%A0%9D%ED%8A%B8-%ED%9A%8C%EA%B3%A0-KPT-%EB%B0%A9%EB%B2%95%EB%A1%A0)
