// 3. 로그인
import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { login } from "../api.js";
import Field from "../components/Field.jsx";

export default function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const { notice, from } = useLocation().state ?? {}; // 회원가입 직후에 보여줄 안내, 로그인하고 나서 갈 주소
  const [error, setError] = useState("");
  const [forgot, setForgot] = useState(false);
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSending(true);
    try {
      onLogin(await login(form.get("email"), form.get("password"), form.has("keep")));
      navigate(from ?? "/posts", { replace: true });
    } catch (e) {
      setError(e.message);
      setSending(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h1>로그인</h1>
      {notice && <p className="notice center" role="status">{notice}</p>}
      <Field label="이메일" name="email" type="email" placeholder="가입한 이메일" required autoComplete="email" />
      <Field label="비밀번호" name="password" type="password" placeholder="숫자 6자리" required inputMode="numeric" maxLength={6} autoComplete="current-password" />
      <label className="keep-login">
        <input type="checkbox" name="keep" /> 로그인 상태 유지 <span className="hint">30일 동안</span>
      </label>
      {error && <p className="error center" role="alert">{error}</p>}
      <button className="button main-button" disabled={sending}>로그인</button>
      <p className="center">
        비밀번호를 까먹었을 때 <button type="button" className="button" onClick={() => setForgot(true)}>비밀번호 찾기</button>
      </p>
      {forgot && <p className="notice center" role="status">관리자에게 문의하세요</p>}
    </form>
  );
}
