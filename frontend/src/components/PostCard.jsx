// 구인 글 하나를 보여주는 블록
import { slotLabel } from "../sessions.js";

export default function PostCard({ post, closed }) {
  return (
    <article className={closed ? "post closed" : "post"}>
      <p className="leader"><span className="hint">팀장</span><strong>{post.leader.name}</strong></p>
      <div className="song">
        <h3>{post.song}</h3>
        <p>{post.artist}</p>
        {post.comment && <p className="comment">{post.comment}</p>}
      </div>
      <ul className="slots">
        {post.slots.map((slot) => (
          <li key={slot.id} className={`slot ${slot.session} ${slot.member ? "filled" : ""}`}>
            <strong>{slotLabel(slot)}</strong>
            {/* 지원 API가 생기면 '구하는 중'을 지원하기 버튼으로 바꾼다 */}
            <span>{slot.member ? slot.member.name : "구하는 중"}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
