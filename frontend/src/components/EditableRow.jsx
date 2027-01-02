// 내 정보의 한 줄. '수정'을 누르면 그 자리에서 고치고 저장한다.
import { useState } from "react";

// findError: 조건에 맞지 않으면 이유를, 맞으면 ""를 돌려주는 함수. children: 고치기 전에 보여줄 내용
// editLabel: 고치기 버튼의 글자, after: 그 버튼 뒤에 보여줄 것
export default function EditableRow({ label, editLabel = "수정", value, findError, onSave, children, after, ...inputProps }) {
  const [text, setText] = useState(null); // 고치는 중인 글자. 고치는 중이 아니면 null
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  function close() {
    setText(null);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const newValue = text.trim();
    const found = findError(newValue);
    setError(found);
    if (found) return;

    setSending(true);
    try {
      await onSave(newValue || null); // 비우면 null을 보내서 지운다
      close();
    } catch (e) {
      setError(e.message);
    }
    setSending(false);
  }

  if (text === null) {
    return (
      <div className="info-row">
        <dt>{label}</dt>
        <dd>
          {children}
          <button type="button" className="button small" aria-label={`${label} ${editLabel}`} onClick={() => setText(value ?? "")}>{editLabel}</button>
          {after}
        </dd>
      </div>
    );
  }

  return (
    <div className="info-row">
      <dt>{label}</dt>
      <dd>
        <form className="edit-form" onSubmit={handleSubmit} noValidate>
          <input autoFocus aria-label={label} aria-invalid={Boolean(error)} value={text} onChange={(e) => setText(e.target.value)} {...inputProps} />
          <button className="button small main-button" disabled={sending}>저장</button>
          <button type="button" className="button small" disabled={sending} onClick={close}>취소</button>
          {error && <p className="error" role="alert">{error}</p>}
        </form>
      </dd>
    </div>
  );
}
