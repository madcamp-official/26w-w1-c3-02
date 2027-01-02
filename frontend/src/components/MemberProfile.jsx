// 회원 목록의 블록 하나: 그림, 이름, 좋아하는 장르, 희망 세션, 하고 싶은 말, 연주 영상
import { sessionLabel } from "../sessions.js";
import BandMember from "./BandMember.jsx";
import GenreTags from "./GenreTags.jsx";

// session: 왼쪽에 어떤 악기의 멤버를 그릴지
export default function MemberProfile({ member, session }) {
  return (
    <li className={`profile ${session}`}>
      <svg viewBox="-130 -360 260 372" aria-hidden="true"><BandMember code={session} /></svg>
      <div>
        <div className="profile-head">
          <h3>{member.name}</h3>
          <GenreTags genres={member.genres} other={member.genre_other} max={3} />
        </div>
        <p className="member-sessions">
          {member.sessions.map((code) => <span key={code} className={`slot-name my-session ${code}`}>{sessionLabel(code)}</span>)}
        </p>
        {member.message && <p className="comment">{member.message}</p>}
        {member.videos.length > 0 && (
          <p className="profile-videos">
            {member.videos.map((video, i) => (
              <a key={video.id} href={video.url} target="_blank" rel="noreferrer" className="button small">연주 영상{member.videos.length > 1 && ` ${i + 1}`}</a>
            ))}
          </p>
        )}
      </div>
    </li>
  );
}
