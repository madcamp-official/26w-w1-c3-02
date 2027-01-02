// 내 정보의 '좋아하는 장르' 줄. '수정'을 누르면 그 자리에서 다시 고른다.
import { useState } from "react";
import GenrePicker from "./GenrePicker.jsx";
import GenreTags from "./GenreTags.jsx";

export default function MyGenres({ genres, other, onSave }) {
  const [picked, setPicked] = useState(null); // 고치는 중인 장르. 고치는 중이 아니면 null
  const [text, setText] = useState(""); // 고치는 중인 '그 외 장르' 이름
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  function open() {
    setPicked(genres);
    setText(other ?? "");
  }

  function close() {
    setPicked(null);
    setError("");
  }

  async function handleSave() {
    if (picked.length === 0) return setError("장르를 1개 이상 골라 주세요");
    setSending(true);
    try {
      await onSave({ genres: picked, genre_other: text });
      close();
    } catch (e) {
      setError(e.message);
    }
    setSending(false);
  }

  return (
    <div className="info-row">
      <dt>좋아하는 장르</dt>
      <dd>
        {picked === null ? (
          <>
            {genres.length > 0 ? <GenreTags genres={genres} other={other} /> : <span className="hint">아직 고르지 않았어요</span>}
            <button type="button" className="button small" aria-label="좋아하는 장르 수정" onClick={open}>수정</button>
          </>
        ) : (
          <>
            <GenrePicker picked={picked} onChange={setPicked} other={text} onOtherChange={setText} />
            <button type="button" className="button small main-button" disabled={sending} onClick={handleSave}>저장</button>
            <button type="button" className="button small" disabled={sending} onClick={close}>취소</button>
            {error && <p className="error full" role="alert">{error}</p>}
          </>
        )}
      </dd>
    </div>
  );
}
