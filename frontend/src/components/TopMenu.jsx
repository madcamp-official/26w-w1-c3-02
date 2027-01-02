// 모든 화면 위에 고정되는 메뉴
import { useState } from "react";
import { Link, NavLink } from "react-router";
import { logout } from "../api.js";
import Popup from "./Popup.jsx";

export default function TopMenu({ me }) {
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
      {/* 로고 그림이 생기면 이 글자를 그림으로 바꾼다 */}
      <Link to="/" className="logo">합주 구인</Link>
      <nav aria-label="상단 메뉴">
        <NavLink to="/posts" className="button">세션 구인 글</NavLink>
        <NavLink to="/members" className="button">회원 목록</NavLink>
        <NavLink to="/mypage" className="button">마이페이지</NavLink>
      </nav>
      <div className="top-buttons">
        {me ? (
          <>
            <strong>{me.name}님</strong>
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
