// 7. 회원 목록
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { getMembers } from "../api.js";
import MemberProfile from "../components/MemberProfile.jsx";
import { SESSIONS } from "../sessions.js";

// 띄어쓰기와 영어 대소문자가 달라도 찾을 수 있게 맞춘다 (구인 글 검색과 같은 방식)
const simplify = (text) => text.replace(/\s/g, "").toLowerCase();

export default function MembersPage() {
  const [params, setParams] = useSearchParams(); // 주소의 ? 뒤에 있는 값. 예: /members?session=vocal
  const picked = SESSIONS.find((s) => s.code === params.get("session")); // 고른 세션. 없으면 전체
  const [search, setSearch] = useState(""); // 검색창에 적은 말
  const [members, setMembers] = useState(null); // 받기 전이면 null
  const [error, setError] = useState("");

  // 서버가 이름 가나다순으로 준다
  useEffect(() => {
    getMembers().then(setMembers).catch((e) => setError(e.message));
  }, []);

  // 고른 세션을 희망하고, 이름에 검색한 말이 들어 있는 회원만 남긴다. 이름의 일부만 적어도 찾는다.
  const word = search.trim();
  const shown = members?.filter((m) => (!picked || m.sessions.includes(picked.code)) && simplify(m.name).includes(simplify(word)));

  return (
    <>
      <h1 className="logo-font" lang="en">MEMBERS</h1>
      <div className="list-body members-body">
        <input type="search" className="search" aria-label="회원 검색" placeholder="이름으로 검색" maxLength={50} value={search} onChange={(e) => setSearch(e.target.value)} />

        <div className="filters">
          <div role="group" aria-label="희망 세션별">
            <button type="button" aria-pressed={!picked} onClick={() => setParams({})}>전체</button>
            {SESSIONS.map(({ code, label }) => (
              <button key={code} type="button" className={code} aria-pressed={picked?.code === code} onClick={() => setParams({ session: code })}>
                <span className={`dot ${code}`} />{label}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="error" role="alert">{error}</p>}
        {shown && <h2 role="status">{picked ? picked.label : "전체"} {shown.length}명</h2>}
        {shown?.length === 0 && <p className="notice">{word ? `‘${word}’ 검색 결과에 맞는 회원이 없어요.` : "아직 이 세션을 희망하는 회원이 없어요."}</p>}
        <ul className="profiles">
          {shown?.map((m) => <MemberProfile key={m.id} member={m} session={picked?.code ?? m.sessions[0]} />)}
        </ul>
      </div>
    </>
  );
}
