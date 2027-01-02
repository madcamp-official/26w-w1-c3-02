// 4. 세션 구인 글
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getPosts } from "../api.js";
import PostCard from "../components/PostCard.jsx";
import Recruiting from "../components/Recruiting.jsx";
import { SESSIONS } from "../sessions.js";

const SORTS = [
  { code: "latest", label: "최신순" },
  { code: "oldest", label: "오래된순" },
];

// 띄어쓰기와 영어 대소문자가 달라도 찾을 수 있게 맞춘다
const simplify = (text) => text.replace(/\s/g, "").toLowerCase();

// 검색한 말이 곡, 가수(다른 표기도), 팀장, 참여자 이름 중 하나에 들어 있는 글인지. 일부만 적어도 찾는다.
function isFound(post, word) {
  const names = [
    post.song, post.song_alias, post.artist, post.artist_alias,
    post.leader.name, ...post.slots.map((slot) => slot.member?.name),
  ];
  return names.some((name) => name && simplify(name).includes(simplify(word)));
}

export default function PostsPage({ me }) {
  const [sort, setSort] = useState("latest");
  const [session, setSession] = useState(""); // 고른 악기. 비어 있으면 전체
  const [search, setSearch] = useState(""); // 검색창에 적은 말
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

  // 받은 목록에서 검색한 말이 들어 있는 글만 남긴다. 검색창이 비어 있으면 모두 보여준다.
  const word = search.trim();
  const open = posts?.open.filter((post) => isFound(post, word));
  const closed = posts?.closed.filter((post) => isFound(post, word));

  return (
    <>
      <div className="list-head">
        <h1 className="logo-font" lang="en"><Recruiting /></h1>
        <Link to="/posts/new" className="button main-button">+ 새로 만들기</Link>
      </div>

      <div className="list-body">
        <input type="search" className="search" aria-label="구인 글 검색" placeholder="곡, 가수, 팀장, 참여자 이름으로 검색" maxLength={50} value={search} onChange={(e) => setSearch(e.target.value)} />

        <div className="filters">
          <div role="group" aria-label="구인 악기별">
            <button type="button" aria-pressed={session === ""} onClick={() => setSession("")}>전체</button>
            {SESSIONS.map(({ code, label }) => (
              <button key={code} type="button" className={code} aria-pressed={session === code} onClick={() => setSession(code)}>
                <span className={`dot ${code}`} />{label}
              </button>
            ))}
          </div>
          <div className="sorts" role="group" aria-label="정렬">
            {SORTS.map(({ code, label }) => (
              <button key={code} type="button" aria-pressed={sort === code} onClick={() => setSort(code)}>{label}</button>
            ))}
          </div>
        </div>

        <div className="post-list">
          {error && <p className="error" role="alert">{error}</p>}
          {open?.length === 0 && <p className="notice">{word && `‘${word}’ 검색 결과에 `}구인 중인 글이 없어요.</p>}
          {open?.map((post) => <PostCard key={post.id} post={post} me={me} onChange={reload} />)}
        </div>
      </div>

      {/* 악기를 고르면 그 악기를 구하는 글만 받으므로 구인 완료 글은 없다 */}
      {(closed?.length > 0 || (closed && word && !session)) && (
        <section className="post-list line-above closed-list">
          <h2>구인 완료</h2>
          {closed.length === 0 && <p className="notice">‘{word}’ 검색 결과에 구인 완료된 글이 없어요.</p>}
          {closed.map((post) => <PostCard key={post.id} post={post} me={me} closed />)}
        </section>
      )}
    </>
  );
}
