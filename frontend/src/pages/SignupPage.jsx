// 2. 회원가입
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { signup } from "../api.js";
import Field from "../components/Field.jsx";
import GenrePicker from "../components/GenrePicker.jsx";
import SignupUpload from "../components/SignupUpload.jsx";
import VideoPicker from "../components/VideoPicker.jsx";
import { SESSIONS } from "../sessions.js";
import { LINK_ONLY } from "../video.js";

// 조건에 맞지 않는 칸마다 이유를 적어 돌려준다. 모두 맞으면 빈 상자 {}다.
function findErrors(values) {
  const errors = {};
  if (!/^[가-힣]{1,20}$/.test(values.name)) errors.name = "한글로 20자까지 적어 주세요";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "이메일 모양으로 적어 주세요";
  if (!/^[0-9]{6}$/.test(values.password)) errors.password = "숫자 6자리로 적어 주세요";
  if (values.sessions.length === 0) errors.sessions = "세션을 1개 이상 골라 주세요";
  if (values.genres.length === 0) errors.genres = "장르를 1개 이상 골라 주세요";
  if (values.message.length > 200) errors.message = "200자까지 적을 수 있어요";
  return errors;
}

// onLogin: 영상을 올리려고 새 계정으로 로그인했을 때. 다른 계정으로 로그인해 있었다면 그 로그인은 끝난다
export default function SignupPage({ onLogin }) {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [genres, setGenres] = useState([]);
  const [genreOther, setGenreOther] = useState(""); // '그 외 장르'에 직접 적은 이름
  const [videos, setVideos] = useState([]); // 고른 영상 파일과 링크
  const [account, setAccount] = useState(null); // 가입한 뒤 파일을 올릴 계정. 아직 가입 전이면 null
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  // 칸을 고치기 시작하면 그 칸의 오류 문구를 지운다
  const clearError = (name) => setErrors((old) => ({ ...old, [name]: undefined }));

  // 고른 세션이면 빼고, 아니면 더한다
  function toggleSession(code) {
    clearError("sessions");
    setSessions(sessions.includes(code) ? sessions.filter((s) => s !== code) : [...sessions, code]);
  }

  const files = videos.filter((v) => v.kind === "file");
  const goToLogin = () => navigate("/login", { state: { notice: "가입했어요. 로그인해 주세요." } });

  async function handleSubmit(event) {
    event.preventDefault(); // 페이지가 새로고침되는 것을 막는다
    const form = new FormData(event.currentTarget);
    const text = (name) => form.get(name).trim();
    const values = {
      name: text("name"),
      email: text("email"),
      password: form.get("password"),
      sessions,
      genres,
      genre_other: genreOther,
      message: text("message"),
      video_urls: videos.filter((v) => v.kind === "link").map((v) => v.url),
    };

    const found = findErrors(values);
    if (form.get("video_link")?.trim()) found.video_link = "적고 있는 링크를 추가하거나 취소해 주세요";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSending(true);
    try {
      await signup(values);
      if (files.length > 0) setAccount({ email: values.email, password: values.password });
      else goToLogin();
    } catch (e) {
      setErrors(e.status === 409 ? { email: `${e.message}. 로그인해 주세요.` } : { form: e.message });
      setSending(false);
    }
  }

  if (account) return <SignupUpload account={account} files={files} onLogin={onLogin} onDone={goToLogin} />;

  return (
    <form className="form" onSubmit={handleSubmit} onChange={(e) => clearError(e.target.name)} noValidate>
      <h1>회원가입</h1>

      <h2>계정 정보</h2>
      <Field label="이름" name="name" placeholder="한글 이름" hint="필수, 한글" error={errors.name} maxLength={20} autoComplete="name" />
      <Field label="이메일" name="email" type="email" placeholder="로그인할 때 쓰는 이메일" hint="필수" error={errors.email} maxLength={254} autoComplete="email" />
      <Field label="비밀번호" name="password" type="password" placeholder="숫자 6자리" hint="필수, 숫자 6자리" error={errors.password} inputMode="numeric" maxLength={6} autoComplete="new-password" />
      <p className="center">이미 계정이 있는 경우 로그인 페이지로 <Link to="/login" className="button">이동</Link></p>

      <h2 className="line-above">내 연주 정보</h2>
      <div className="field" role="group" aria-labelledby="sessions-label">
        <span id="sessions-label" className="label">희망 세션</span>
        <div>
          <div className="chips">
            {SESSIONS.map(({ code, label }) => (
              <button
                key={code}
                type="button"
                className={`chip ${code}`}
                aria-pressed={sessions.includes(code)}
                onClick={() => toggleSession(code)}
              >
                {sessions.includes(code) && "✓ "}{label}
              </button>
            ))}
          </div>
          <p className={errors.sessions ? "error" : "hint"}>{errors.sessions || "필수, 여러 개 선택 가능"}</p>
        </div>
      </div>
      <div className="field" role="group" aria-labelledby="genres-label">
        <span id="genres-label" className="label">좋아하는 장르</span>
        <div>
          <GenrePicker
            picked={genres}
            onChange={(codes) => { clearError("genres"); setGenres(codes); }}
            other={genreOther}
            onOtherChange={setGenreOther}
          />
          <p className={errors.genres ? "error" : "hint"}>{errors.genres || "필수, 여러 개 선택 가능"}</p>
        </div>
      </div>
      <Field label="하고 싶은 말" name="message" placeholder="예: 연습할 수 있는 시간, 좋아하는 밴드" hint="선택, 200자까지" error={errors.message} maxLength={200} />
      <div className="field" role="group" aria-labelledby="videos-label">
        <span id="videos-label" className="label">연주 영상</span>
        <div>
          <VideoPicker videos={videos} onChange={setVideos} />
          <p className={errors.video_link ? "error" : "hint"}>{errors.video_link || (LINK_ONLY ? "선택" : "선택, 영상 파일은 가입하기를 누른 다음에 올라가요")}</p>
        </div>
      </div>

      {errors.form && <p className="error center" role="alert">{errors.form}</p>}
      <button className="button main-button" disabled={sending}>가입하기</button>
    </form>
  );
}
