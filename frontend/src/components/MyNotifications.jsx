// 마이페이지의 '수락/거절 알림'. X를 누르면 지워진다.
import { deleteNotification, getMyNotifications } from "../api.js";
import { useList } from "../useList.js";
import MemberName from "./MemberName.jsx";

export default function MyNotifications() {
  const { list: notifications, error, sending, run } = useList(getMyNotifications);

  return (
    <section className="my-section line-above">
      <h2>수락/거절 알림</h2>
      {error && <p className="error" role="alert">{error}</p>}
      {notifications?.length === 0 && <p className="hint">아직 알림이 없습니다</p>}
      <ul className="my-list">
        {notifications?.map((n) => (
          <li key={n.id}>
            <p>
              ({n.song} / {n.artist} / <MemberName member={n.leader} />) 지원이{" "}
              <strong className={`result ${n.type}`}>{n.type === "accepted" ? "수락" : "거절"}</strong> 되었어요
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
