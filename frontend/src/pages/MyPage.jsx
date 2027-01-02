// 6. 마이페이지
import { Fragment } from "react";
import { useLocation } from "react-router";
import { updateMe } from "../api.js";
import EditableRow from "../components/EditableRow.jsx";
import MyApplications from "../components/MyApplications.jsx";
import MyGenres from "../components/MyGenres.jsx";
import MyNotifications from "../components/MyNotifications.jsx";
import MyPosts from "../components/MyPosts.jsx";
import MyVideos from "../components/MyVideos.jsx";
import { sessionLabel } from "../sessions.js";

// 회원가입과 같은 조건
const findMessageError = (text) => (text.length > 200 ? "200자까지 적을 수 있어요" : "");

// onChange: 고친 내 정보를 App에 알려서 다른 화면에 다녀와도 그대로 보이게 한다
export default function MyPage({ me, onChange }) {
  const { key } = useLocation(); // 마이페이지에서 내 이름을 다시 누르면 바뀐다. 그때 아래 목록들을 새로 받는다
  const save = async (values) => onChange(await updateMe(values));

  return (
    <div className="my-page">
      <h1 className="logo-font" lang="en">MY PAGE</h1>

      <section className="my-section">
        <h2>내 정보</h2>
        <dl className="info">
          <div className="info-row"><dt>이름</dt><dd>{me.name}</dd></div>
          <div className="info-row"><dt>이메일</dt><dd>{me.email}</dd></div>
          <div className="info-row">
            <dt>비밀번호</dt>
            <dd><span aria-label="가려진 비밀번호">••••••</span><button type="button" className="button small" disabled>변경 (나중에)</button></dd>
          </div>
          <div className="info-row">
            <dt>내 세션</dt>
            <dd>{me.sessions.map((code) => <span key={code} className={`slot-name my-session ${code}`}>{sessionLabel(code)}</span>)}</dd>
          </div>
          <MyGenres genres={me.genres} other={me.genre_other} onSave={save} />
          <EditableRow label="하고 싶은 말" value={me.message} maxLength={200} findError={findMessageError} onSave={(message) => save({ message })}>
            {me.message ? <span>{me.message}</span> : <span className="hint">아직 적지 않았어요</span>}
          </EditableRow>
          <MyVideos videos={me.videos} onChange={(change) => onChange((old) => ({ ...old, videos: change(old.videos) }))} />
        </dl>
      </section>

      <Fragment key={key}>
        <MyPosts me={me} />
        <MyApplications />
        <MyNotifications />
      </Fragment>
    </div>
  );
}
