// 6. 마이페이지
import { updateMe } from "../api.js";
import EditableRow from "../components/EditableRow.jsx";
import MyApplications from "../components/MyApplications.jsx";
import MyNotifications from "../components/MyNotifications.jsx";
import MyPosts from "../components/MyPosts.jsx";
import { sessionLabel } from "../sessions.js";

// 회원가입과 같은 조건
const findMessageError = (text) => (text.length > 200 ? "200자까지 적을 수 있어요" : "");
const findUrlError = (url) => (url && !/^https:\/\/\S+$/.test(url) ? "https://로 시작하는 주소를 적어 주세요" : "");

// onChange: 고친 내 정보를 App에 알려서 다른 화면에 다녀와도 그대로 보이게 한다
export default function MyPage({ me, onChange }) {
  const save = async (values) => onChange(await updateMe(values));

  return (
    <div className="my-page">
      <h1>마이페이지</h1>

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
          <EditableRow label="하고 싶은 말" value={me.message} maxLength={200} findError={findMessageError} onSave={(message) => save({ message })}>
            {me.message ? <span>{me.message}</span> : <span className="hint">아직 적지 않았어요</span>}
          </EditableRow>
          <EditableRow label="연주 영상" value={me.video_url} type="url" placeholder="https://" maxLength={500} findError={findUrlError} onSave={(video_url) => save({ video_url })}>
            {me.video_url ? <a href={me.video_url} target="_blank" rel="noreferrer">영상 링크</a> : <span className="hint">아직 적지 않았어요</span>}
          </EditableRow>
        </dl>
      </section>

      <MyPosts me={me} />
      <MyApplications />
      <MyNotifications />
    </div>
  );
}
