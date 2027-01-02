// 마이페이지의 '알림': 지원 결과와 참여 취소. X를 누르면 지워진다.
import { deleteNotification, getMyNotifications } from "../api.js";
import { useList } from "../useList.js";
import MemberName from "./MemberName.jsx";

// 알림 종류마다 보여줄 말
const WORDS = {
  accepted: ["지원이", "수락"],
  rejected: ["지원이", "거절"],
  removed: ["참여가", "취소"],
};

export default function MyNotifications() {
  const { list: notifications, error, sending, run } = useList(getMyNotifications);

  return (
    <section className="my-section line-above">
      <h2>알림</h2>
      {error && <p className="error" role="alert">{error}</p>}
      {notifications?.length === 0 && <p className="hint">아직 알림이 없습니다</p>}
      <ul className="my-list">
        {notifications?.map((n) => (
          <li key={n.id}>
            <p>
              ({n.song} / {n.artist} / <MemberName member={n.leader} />) {WORDS[n.type][0]}{" "}
              <strong className={`result ${n.type}`}>{WORDS[n.type][1]}</strong> 되었어요
            </p>
            <div className="my-buttons">
              <button type="button" className="button small" aria-label={`${n.song} 알림 지우기`} disabled={sending} onClick={() => run(() => deleteNotification(n.id))}>X</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
