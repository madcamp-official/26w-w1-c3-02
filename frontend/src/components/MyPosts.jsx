// 마이페이지의 '내가 올린 구인 글'과 '지원 현황'
import { useState } from "react";
import { acceptApplication, deleteDecision, deletePost, getMyPosts, rejectApplication } from "../api.js";
import { slotLabel } from "../sessions.js";
import { useList } from "../useList.js";
import MemberName from "./MemberName.jsx";

// 이름 뒤에 붙는 말. 마지막 글자에 받침이 있으면 '이', 없으면 '가'
const josa = (name) => ((name.charCodeAt(name.length - 1) - 0xac00) % 28 > 0 ? "이" : "가");

export default function MyPosts() {
  const { list: posts, error, sending, run } = useList(getMyPosts);
  const [askingId, setAskingId] = useState(null); // 정말 삭제할지 묻고 있는 글의 번호

  // 글마다 들어 있는 지원을 한 줄로 모은다
  const applications = posts?.flatMap((post) => post.applications.map((a) => ({ ...a, post })));
  const decided = posts?.flatMap((post) => post.decided.map((a) => ({ ...a, post }))); // 이미 수락하거나 거절한 지원

  async function handleDelete(id) {
    await run(() => deletePost(id));
    setAskingId(null);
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
                <button type="button" className="button small danger" aria-label={`${post.song} 삭제`} disabled={sending} onClick={() => setAskingId(post.id)}>삭제</button>
              </div>
            )}
          </li>
        ))}
      </ul>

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
