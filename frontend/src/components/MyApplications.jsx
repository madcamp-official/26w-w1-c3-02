// 마이페이지의 '내가 지원한 구인 글'. 결과가 나온 지원은 여기서 사라지고 알림에 나온다.
import { cancelApplication, getMyApplications } from "../api.js";
import { slotLabel } from "../sessions.js";
import { useList } from "../useList.js";
import MemberName from "./MemberName.jsx";

export default function MyApplications() {
  const { list: applications, error, sending, run } = useList(getMyApplications);

  return (
    <section className="my-section line-above">
      <h2>내가 지원한 구인 글</h2>
      {error && <p className="error" role="alert">{error}</p>}
      {applications?.length === 0 && <p className="hint">결과를 기다리는 지원이 없습니다</p>}
      <ul className="my-list">
        {applications?.map((a) => (
          <li key={a.id}>
            <p><span className="hint">팀장</span> <MemberName member={a.leader} /></p>
            <p><span className="hint">곡</span> {a.song}</p>
            <p><span className="hint">가수</span> {a.artist}</p>
            <p><span className="hint">세션</span> {slotLabel(a)}</p>
            <div className="my-buttons">
              <button type="button" className="button small danger-fill" aria-label={`${a.song} 지원 취소`} disabled={sending} onClick={() => run(() => cancelApplication(a.id))}>취소</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
