// 주소마다 어떤 화면을 보여줄지 정하는 파일
import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { clearUnread, getMe, getUnread } from "./api.js";
import { BandShapes } from "./components/BandMember.jsx";
import TopMenu from "./components/TopMenu.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import MembersPage from "./pages/MembersPage.jsx";
import MyPage from "./pages/MyPage.jsx";
import NewPostPage from "./pages/NewPostPage.jsx";
import PostsPage from "./pages/PostsPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";

export default function App() {
  const [me, setMe] = useState(null); // 로그인한 회원. 로그인 전이면 null
  const [checking, setChecking] = useState(true); // 로그인했는지 확인하는 중인지
  const [expired, setExpired] = useState(false); // 오래 쓰지 않아서 로그아웃됐는지
  const [unread, setUnread] = useState(0); // 아직 보지 않은 알림과 새 지원의 개수. 이름 옆 빨간 원에 적는다
  const [error, setError] = useState("");
  const { pathname, search, key } = useLocation(); // 지금 주소. key는 메뉴를 누를 때마다 바뀐다

  // 사이트를 열면 로그인한 상태인지 서버에 한 번 물어본다
  useEffect(() => {
    getMe()
      .then(setMe)
      .catch((e) => {
        if (e.status !== 401) setError(e.message); // 401은 로그인 전이라는 뜻이라 오류가 아니다
      })
      .finally(() => setChecking(false));
  }, []);

  // 쓰던 중에 로그인이 끝났으면 로그아웃 상태로 바꾼다
  useEffect(() => {
    if (!me) return;
    const end = () => {
      setMe(null);
      setExpired(true);
    };
    window.addEventListener("need-login", end);
    return () => window.removeEventListener("need-login", end);
  }, [me]);

  // 다른 화면으로 옮기거나 이 탭으로 돌아올 때 개수를 새로 센다. 마이페이지를 열면 모두 본 것이 된다.
  // 시간마다 물어보면 쓰지 않아도 로그인이 계속 이어져서 그렇게 하지 않는다.
  const myId = me?.id;
  useEffect(() => {
    if (!myId) return setUnread(0);
    let left = false; // 답을 기다리는 사이에 다른 화면으로 옮겼는지
    const show = (count) => !left && setUnread(count);
    const count = () => {
      if (!document.hidden) getUnread().then((data) => show(data.count)).catch(() => show(0)); // 못 세면 숨긴다
    };
    if (pathname === "/mypage") {
      setUnread(0);
      clearUnread().catch(() => {}); // 실패하면 다른 화면으로 옮길 때 숫자가 다시 나온다
    } else {
      count();
    }
    document.addEventListener("visibilitychange", count);
    return () => {
      left = true;
      document.removeEventListener("visibilitychange", count);
    };
  }, [myId, pathname, key]);

  if (checking) return null;

  const notice = expired ? "로그인이 끝났어요. 다시 로그인해 주세요." : undefined;

  // 로그인해야 볼 수 있는 화면. 로그인 전이면 로그인 페이지로 보내고, 로그인하면 보려던 화면(from)으로 돌아온다.
  const needLogin = (page) => (me ? page : <Navigate to="/login" replace state={{ from: pathname + search, notice }} />);

  return (
    <>
      <BandShapes />
      <img src="/stage.svg" alt="" className="stage-light" />
      <TopMenu me={me} unread={unread} />
      <main>
        {error && <p className="error center" role="alert">{error}</p>}
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/signup" element={<SignupPage onLogin={() => setMe(null)} />} />
          <Route path="/login" element={<LoginPage onLogin={setMe} />} />
          <Route path="/posts" element={needLogin(<PostsPage me={me} />)} />
          <Route path="/posts/new" element={needLogin(<NewPostPage me={me} />)} />
          <Route path="/members" element={needLogin(<MembersPage />)} />
          <Route path="/mypage" element={needLogin(<MyPage me={me} onChange={setMe} />)} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
