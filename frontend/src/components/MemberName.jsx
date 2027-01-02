// 회원 이름. 커서를 올리면 그 사람의 정보 블록이 나온다.
import { useEffect, useRef, useState } from "react";
import { sessionLabel } from "../sessions.js";
import GenreTags from "./GenreTags.jsx";

const CARD_WIDTH = 240;

// 이름 바로 옆에 블록을 놓는다. 화면 밖으로 나가면 반대쪽에 놓는다.
function findPlace(name) {
  const left = name.right + CARD_WIDTH < window.innerWidth ? name.right : Math.max(8, name.left - CARD_WIDTH);
  return name.top < window.innerHeight / 2
    ? { left, top: name.top }
    : { left, bottom: window.innerHeight - name.bottom };
}

// focusable: 키보드 Tab으로도 이름을 고를 수 있게 할지
export default function MemberName({ member, focusable = true }) {
  const [place, setPlace] = useState(null); // 블록의 위치. 블록이 닫혀 있으면 null

  const nameRef = useRef(null); // 화면에 그려진 이름. 위치를 잴 때 쓴다

  const open = () => setPlace(findPlace(nameRef.current.getBoundingClientRect()));
  const close = () => setPlace(null);

  // 스크롤하면 이름이 움직이므로 블록도 따라가게 한다. 이름이 커서에서 벗어났으면 닫는다
  const isOpen = place !== null;
  useEffect(() => {
    if (!isOpen) return;
    const follow = () => (nameRef.current.matches(":hover, :focus-within") ? open() : close());
    window.addEventListener("scroll", follow, true);
    return () => window.removeEventListener("scroll", follow, true);
  }, [isOpen]);

  return (
    <span
      ref={nameRef}
      className="member-name"
      tabIndex={focusable ? 0 : undefined}
      onMouseEnter={open}
      onMouseLeave={close}
      onFocus={place ? undefined : open}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && close()}
    >
      {member.name}
      {place && (
        // 블록 안을 눌렀을 때 뒤에 있는 것까지 눌리지 않게 막는다
        <span className="member-card" style={{ ...place, width: CARD_WIDTH }} onClick={(e) => e.stopPropagation()}>
          <strong>{member.name}</strong>
          <span className="member-sessions">
            <span className="hint">세션</span>
            {member.sessions.map((code) => <span key={code} className={`slot-name my-session ${code}`}>{sessionLabel(code)}</span>)}
          </span>
          <GenreTags genres={member.genres} other={member.genre_other} />
          {member.message && <span><span className="hint">하고 싶은 말</span><br />{member.message}</span>}
          {member.videos.map((video, i) => (
            <a key={video.id} href={video.url} target="_blank" rel="noreferrer">연주 영상{member.videos.length > 1 && ` ${i + 1}`} 보기</a>
          ))}
        </span>
      )}
    </span>
  );
}
