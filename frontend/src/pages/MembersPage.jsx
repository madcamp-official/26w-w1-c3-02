// 7. 회원 목록
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { getMembers } from "../api.js";
import MemberProfile from "../components/MemberProfile.jsx";
import { SESSIONS } from "../sessions.js";

export default function MembersPage() {
  const [params, setParams] = useSearchParams(); // 주소의 ? 뒤에 있는 값. 예: /members?session=vocal
  const picked = SESSIONS.find((s) => s.code === params.get("session")); // 고른 세션. 없으면 전체
  const [members, setMembers] = useState(null); // 받기 전이면 null
  const [error, setError] = useState("");

  // 서버가 이름 가나다순으로 준다
  useEffect(() => {
    getMembers().then(setMembers).catch((e) => setError(e.message));
  }, []);

  const shown = members?.filter((m) => !picked || m.sessions.includes(picked.code));

  return (
    <>
      <h1>회원 목록</h1>
      <div className="list-body members-body">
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
        {shown?.length === 0 && <p className="notice">아직 이 세션을 희망하는 회원이 없어요.</p>}
        <ul className="profiles">
          {shown?.map((m) => <MemberProfile key={m.id} member={m} session={picked?.code ?? m.sessions[0]} />)}
        </ul>
      </div>
    </>
  );
}
