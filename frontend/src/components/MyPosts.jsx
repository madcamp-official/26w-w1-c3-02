// 마이페이지의 '내가 올린 구인 글'
import { useEffect, useState } from "react";
import { deletePost, getMyPosts } from "../api.js";

export default function MyPosts() {
  const [posts, setPosts] = useState(null); // 아직 못 받았으면 null
  const [askingId, setAskingId] = useState(null); // 정말 삭제할지 묻고 있는 글의 번호
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const load = () => getMyPosts().then(setPosts);

  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, []);

  // 성공하든 실패하든 목록을 새로 불러와서 지금 상태를 보여준다
  async function handleDelete(id) {
    setSending(true);
    setError("");
    try {
      await deletePost(id);
    } catch (e) {
      setError(e.message);
    }
    await load().catch((e) => setError(e.message));
    setAskingId(null);
    setSending(false);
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
              <div className="ask" role="group" aria-label="삭제 확인">
                <p>이 글을 삭제할까요? 되돌릴 수 없습니다</p>
                <button type="button" className="button small danger" disabled={sending} onClick={() => handleDelete(post.id)}>삭제</button>
                <button type="button" className="button small" autoFocus disabled={sending} onClick={() => setAskingId(null)}>취소</button>
              </div>
            ) : (
              <button type="button" className="button small danger" aria-label={`${post.song} 삭제`} disabled={sending} onClick={() => setAskingId(post.id)}>삭제</button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
