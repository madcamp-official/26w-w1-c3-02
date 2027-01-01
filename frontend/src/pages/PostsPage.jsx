// 4. 세션 구인 글
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getPosts } from "../api.js";
import PostCard from "../components/PostCard.jsx";
import { SESSIONS } from "../sessions.js";

const SORTS = [
  { code: "latest", label: "최신순" },
  { code: "oldest", label: "오래된순" },
];

export default function PostsPage({ me }) {
  const [sort, setSort] = useState("latest");
  const [session, setSession] = useState(""); // 고른 악기. 비어 있으면 전체
  const [posts, setPosts] = useState(null); // { open: [...], closed: [...] }. 받기 전이면 null
  const [error, setError] = useState("");
  const [reloads, setReloads] = useState(0); // 1씩 늘리면 목록을 다시 받는다
  const reload = () => setReloads((n) => n + 1);

  // 화면을 열 때, 그리고 정렬이나 악기를 바꾸거나 지원할 때마다 목록을 다시 받는다
  useEffect(() => {
    let old = false; // 그 사이 다른 것을 골랐으면 늦게 온 답은 버린다
    getPosts(sort, session)
      .then((data) => {
        if (old) return;
        setPosts(data);
        setError("");
      })
      .catch((e) => !old && setError(e.message));
    return () => { old = true; };
  }, [sort, session, reloads]);

  return (
    <>
      <h1>세션 구인 글</h1>
      <div className="list-head">
        <h2>구인 중</h2>
        <Link to="/posts/new" className="button main-button">+ 새로 만들기</Link>
      </div>

      <div className="list-body">
        <div className="filters">
          <div role="group" aria-label="정렬">
            {SORTS.map(({ code, label }) => (
              <button key={code} type="button" aria-pressed={sort === code} onClick={() => setSort(code)}>{label}</button>
            ))}
          </div>
          <div role="group" aria-label="구인 악기별">
            <p className="hint">구인 악기별</p>
            <button type="button" aria-pressed={session === ""} onClick={() => setSession("")}>전체</button>
            {SESSIONS.map(({ code, label }) => (
              <button key={code} type="button" aria-pressed={session === code} onClick={() => setSession(code)}>
                <span className={`dot ${code}`} />{label}
              </button>
            ))}
          </div>
        </div>

        <div className="post-list">
          {error && <p className="error" role="alert">{error}</p>}
          {posts?.open.length === 0 && <p className="notice">구인 중인 글이 없어요.</p>}
          {posts?.open.map((post) => <PostCard key={post.id} post={post} me={me} onChange={reload} />)}
        </div>
      </div>

      {posts?.closed.length > 0 && (
        <section className="post-list line-above closed-list">
          <h2>구인 완료</h2>
          {posts.closed.map((post) => <PostCard key={post.id} post={post} me={me} closed />)}
        </section>
      )}
    </>
  );
}
