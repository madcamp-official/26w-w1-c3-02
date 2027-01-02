// 구인 글 하나를 보여주는 블록
import { useState } from "react";
import { applyToSlot, cancelApplication } from "../api.js";
import { slotLabel } from "../sessions.js";
import BandMember from "./BandMember.jsx";
import MemberName from "./MemberName.jsx";
import Popup from "./Popup.jsx";

export default function PostCard({ post, me, closed, onChange }) {
  const [sending, setSending] = useState(false);
  const [askingSlot, setAskingSlot] = useState(null); // 지원할지 묻고 있는 자리
  const [error, setError] = useState(""); // 지원이나 취소가 안 된 이유

  // 내가 올린 글이거나 이미 맡은 자리가 있으면 지원할 수 없다
  const canApply = post.leader.id !== me.id && !post.slots.some((slot) => slot.member?.id === me.id);

  // 지원하거나 취소한 뒤 목록을 다시 받는다
  async function send(action) {
    setSending(true);
    try {
      await action();
      onChange();
    } catch (e) {
      setError(e.message); // 이유를 팝업으로 보여주고, 팝업을 닫으면 목록을 다시 받는다
    }
    setSending(false);
  }

  function handleConfirm() {
    setAskingSlot(null);
    send(() => applyToSlot(askingSlot.id));
  }

  // 지원하기를 누르면 뜨는 팝업. 어디에 지원하는지 한 번 더 물어본다.
  // 이 곡의 다른 세션에 이미 지원했으면 먼저 취소하라고 알려준다.
  function applyPopup() {
    const close = () => setAskingSlot(null);
    const applied = post.slots.find((slot) => slot.my_application_id);
    if (applied) {
      return (
        <Popup title="이미 지원한 곡이에요" onClose={close}>
          <p>이 곡의 <strong className={`slot-name ${applied.session}`}>{slotLabel(applied)}</strong> 세션에 지원했어요. 다른 세션에 지원하려면 먼저 지원을 취소해 주세요.</p>
        </Popup>
      );
    }
    return (
      <Popup title="이 세션에 지원할까요?" confirmLabel="지원하기" onConfirm={handleConfirm} onClose={close}>
        <dl className="popup-info">
          <dt>곡</dt><dd>{post.song}</dd>
          <dt>가수</dt><dd>{post.artist}</dd>
          <dt>팀장</dt><dd>{post.leader.name}</dd>
          <dt>세션</dt><dd><strong className={`slot-name ${askingSlot.session}`}>{slotLabel(askingSlot)}</strong></dd>
        </dl>
      </Popup>
    );
  }

  // 자리 안에 보여줄 것: 구한 회원 이름, 지원 취소, 지원하기, 구하는 중
  function slotContent(slot) {
    if (slot.member) return <span><MemberName member={slot.member} />{slot.member.id === me.id && " (나)"}</span>;
    if (slot.my_application_id) {
      return <button type="button" className="button" disabled={sending} onClick={() => send(() => cancelApplication(slot.my_application_id))}>지원 취소</button>;
    }
    if (canApply) {
      return <button type="button" className="button apply" disabled={sending} onClick={() => setAskingSlot(slot)}>지원하기</button>;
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

      {askingSlot && applyPopup()}
      {error && <Popup title="처리하지 못했어요" onClose={() => { setError(""); onChange(); }}><p>{error}</p></Popup>}
    </article>
  );
}
