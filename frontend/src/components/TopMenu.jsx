// 모든 화면 위에 고정되는 메뉴
import { useState } from "react";
import { Link, NavLink } from "react-router";
import { logout } from "../api.js";
import Popup from "./Popup.jsx";
import Recruiting from "./Recruiting.jsx";

export default function TopMenu({ me, unread }) {
  const [error, setError] = useState("");

  async function handleLogout() {
    try {
      await logout();
      window.location.href = "/"; // 홈을 새로 열어서 남아 있던 정보를 모두 비운다
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <header className="top-menu">
      <Link to="/" className="logo"><img src="/logo.svg" alt="LetsPlay 홈" /></Link>
      <nav aria-label="상단 메뉴">
        <NavLink to="/posts" className="button logo-font" lang="en"><Recruiting /></NavLink>
        <NavLink to="/members" className="button logo-font" lang="en">MEMBERS</NavLink>
      </nav>
      <div className="top-buttons">
        {me ? (
          <>
            <NavLink to="/mypage" className="my-name" aria-label={unread > 0 ? `${me.name}님, 새 알림 ${unread}개` : undefined}>
              {me.name}님
              {unread > 0 && <span className="count">{unread > 99 ? "99+" : unread}</span>}
            </NavLink>
            <button type="button" className="button" onClick={handleLogout}>로그아웃</button>
          </>
        ) : (
          <>
            <Link to="/signup" className="button">회원가입</Link>
            <Link to="/login" className="button">로그인</Link>
          </>
        )}
      </div>
      {error && <Popup title="로그아웃하지 못했어요" onClose={() => setError("")}><p>{error}</p></Popup>}
    </header>
  );
}
