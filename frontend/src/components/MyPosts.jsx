// 마이페이지의 '내가 올린 구인 글'과 '지원 현황'
import { useState } from "react";
import { acceptApplication, deleteDecision, deletePost, getMyPosts, rejectApplication, removeMember } from "../api.js";
import { slotLabel } from "../sessions.js";
import { useList } from "../useList.js";
import MemberName from "./MemberName.jsx";
import Popup from "./Popup.jsx";

// 이름 뒤에 붙는 말. 마지막 글자에 받침이 있으면 '이', 없으면 '가'
const josa = (name) => ((name.charCodeAt(name.length - 1) - 0xac00) % 28 > 0 ? "이" : "가");

export default function MyPosts({ me }) {
  const { list: posts, error, sending, run } = useList(getMyPosts);
  const [askingId, setAskingId] = useState(null); // 정말 삭제할지 묻고 있는 글의 번호
  const [editingId, setEditingId] = useState(null); // 참가자를 편집하고 있는 글의 번호
  const [removing, setRemoving] = useState(null); // 내보낼지 묻고 있는 { post, slot }

  // 글마다 들어 있는 지원을 한 줄로 모은다
  const applications = posts?.flatMap((post) => post.applications.map((a) => ({ ...a, post })));
  const decided = posts?.flatMap((post) => post.decided.map((a) => ({ ...a, post }))); // 이미 수락하거나 거절한 지원

  async function handleDelete(id) {
    await run(() => deletePost(id));
    setAskingId(null);
  }

  function handleRemove() {
    setRemoving(null);
    run(() => removeMember(removing.slot.id));
  }

  // 참가자 편집의 자리 한 줄. 나(팀장)는 내보낼 수 없다.
  function editRow(post, slot) {
    return (
      <li key={slot.id}>
        <strong className={`slot-name ${slot.session}`}>{slotLabel(slot)}</strong>
        {slot.member ? <span><MemberName member={slot.member} />{slot.member.id === me.id && " (나)"}</span> : <span className="hint">구하는 중</span>}
        {slot.member && slot.member.id !== me.id && (
          <button type="button" className="button small danger" aria-label={`${slot.member.name} 내보내기`} disabled={sending} onClick={() => setRemoving({ post, slot })}>내보내기</button>
        )}
      </li>
    );
  }

  return (
    <section className="my-section line-above">
      <h2>내가 올린 구인 글</h2>
      {error && <p className="error" role="alert">{error}</p>}
      {posts?.length === 0 && <p className="hint">아직 올린 글이 없습니다</p>}
      <ul className="my-list">
        {posts?.map((post) => (
          <li key={post.id}>
            <p><span className="hint">곡</span> {post.song}</p>
            <p><span className="hint">가수</span> {post.artist}</p>
            {askingId === post.id ? (
              <div className="my-buttons" role="group" aria-label="삭제 확인">
                <p>이 글을 삭제할까요? 되돌릴 수 없습니다</p>
                <button type="button" className="button small danger" disabled={sending} onClick={() => handleDelete(post.id)}>삭제</button>
                <button type="button" className="button small" autoFocus disabled={sending} onClick={() => setAskingId(null)}>취소</button>
              </div>
            ) : (
              <div className="my-buttons">
                <button type="button" className="button small" aria-label={`${post.song} 참가자 편집`} aria-expanded={editingId === post.id} onClick={() => setEditingId(editingId === post.id ? null : post.id)}>
                  {editingId === post.id ? "편집 닫기" : "참가자 편집"}
                </button>
                <button type="button" className="button small danger" aria-label={`${post.song} 삭제`} disabled={sending} onClick={() => setAskingId(post.id)}>삭제</button>
              </div>
            )}
            {editingId === post.id && <ul className="edit-members">{post.slots.map((slot) => editRow(post, slot))}</ul>}
          </li>
        ))}
      </ul>

      {removing && (
        <Popup title="이 참가자를 내보낼까요?" confirmLabel="내보내기" onConfirm={handleRemove} onClose={() => setRemoving(null)}>
          <p>{removing.post.song}({removing.post.artist})에서 {removing.slot.member.name}님을 내보내면 <strong className={`slot-name ${removing.slot.session}`}>{slotLabel(removing.slot)}</strong> 자리를 다시 구하게 되고, {removing.slot.member.name}님에게 알림이 가요.</p>
        </Popup>
      )}

      <h3>지원 현황</h3>
      {applications?.length === 0 && <p className="hint">결과를 기다리는 지원이 없습니다</p>}
      <ul className="my-list">
        {applications?.map((a) => (
          <li key={a.id}>
            <p>
              ({a.post.song} / {a.post.artist} / {slotLabel(a)})에 <MemberName member={a.applicant} />{josa(a.applicant.name)} 지원
            </p>
            <div className="my-buttons">
              <button type="button" className="button small main-button" disabled={sending} onClick={() => run(() => acceptApplication(a.id))}>수락</button>
              <button type="button" className="button small" disabled={sending} onClick={() => run(() => rejectApplication(a.id))}>거절</button>
            </div>
          </li>
        ))}
      </ul>

      {decided?.length > 0 && (
        <div className="decided line-above">
          <h4>수락/거절 내역</h4>
          <ul className="my-list">
            {decided.map((a) => (
              <li key={a.id}>
                <p>
                  ({a.post.song} / {a.post.artist} / {slotLabel(a)}) <MemberName member={a.applicant} />님의 지원을{" "}
                  <strong className={`result ${a.status}`}>{a.status === "accepted" ? "수락" : "거절"}</strong> 했어요
                </p>
                <div className="my-buttons">
                  <button type="button" className="button small" aria-label={`${a.applicant.name} ${a.post.song} 내역 지우기`} disabled={sending} onClick={() => run(() => deleteDecision(a.id))}>X</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
