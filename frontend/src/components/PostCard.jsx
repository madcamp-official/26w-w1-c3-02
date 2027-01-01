// 구인 글 하나를 보여주는 블록
import { useState } from "react";
import { applyToSlot, cancelApplication } from "../api.js";
import { slotLabel } from "../sessions.js";
import BandMember from "./BandMember.jsx";
import MemberName from "./MemberName.jsx";

export default function PostCard({ post, me, closed, onChange }) {
  const [sending, setSending] = useState(false);

  // 내가 올린 글이거나 이미 맡은 자리가 있으면 지원할 수 없다
  const canApply = post.leader.id !== me.id && !post.slots.some((slot) => slot.member?.id === me.id);

  // 지원하거나 취소한 뒤 목록을 다시 받는다
  async function send(action) {
    setSending(true);
    try {
      await action();
    } catch (e) {
      alert(e.message);
    }
    setSending(false);
    onChange();
  }

  // 어디에 지원하는지 한 번 더 물어보고, 확인을 누르면 지원한다
  function handleApply(slot) {
    const question = `${post.song}(${post.artist}), 팀장 ${post.leader.name}의 ${slotLabel(slot)} 세션에 지원할까요?`;
    if (window.confirm(question)) send(() => applyToSlot(slot.id));
  }

  // 자리 안에 보여줄 것: 구한 회원 이름, 지원 취소, 지원하기, 구하는 중
  function slotContent(slot) {
    if (slot.member) return <span><MemberName member={slot.member} />{slot.member.id === me.id && " (나)"}</span>;
    if (slot.my_application_id) {
      return <button type="button" className="button" disabled={sending} onClick={() => send(() => cancelApplication(slot.my_application_id))}>지원 취소</button>;
    }
    if (canApply) {
      return <button type="button" className="button apply" disabled={sending} onClick={() => handleApply(slot)}>지원하기</button>;
    }
    return <span>구하는 중</span>;
  }

  return (
    <article className={closed ? "post closed" : "post"}>
      <p className="leader">
        <span className="hint">팀장</span>
        <MemberName member={post.leader} />
        {post.leader.id === me.id && <span className="my-post">내 글</span>}
      </p>
      <div className="song">
        <h3>{post.song}</h3>
        <p>{post.artist}</p>
        {post.comment && <p className="comment">{post.comment}</p>}
      </div>
      <ul className="slots">
        {post.slots.map((slot) => (
          <li key={slot.id} className={`slot ${slot.session} ${slot.member ? "filled" : ""}`}>
            {/* 구하는 자리는 조명이 켜진 멤버, 구한 자리는 불이 꺼진 멤버 */}
            <svg viewBox="-130 -360 260 372" aria-hidden="true"><BandMember code={slot.session} /></svg>
            <strong>{slotLabel(slot)}</strong>
            {slotContent(slot)}
          </li>
        ))}
      </ul>
    </article>
  );
}
