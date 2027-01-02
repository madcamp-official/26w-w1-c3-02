// 회원가입의 '연주 영상' 칸. 여기서는 고르기만 하고, 올리는 것은 가입한 다음에 한다.
import { useRef, useState } from "react";
import { findFileError, findUrlError, LINK_ONLY, MAX_COUNT, totalSize } from "../video.js";
import { VideoErrors, VideoLimits, VideoList } from "./VideoParts.jsx";

// videos: 고른 영상 목록. 파일이면 { id, kind, title, size, file }, 링크면 { id, kind, url }
export default function VideoPicker({ videos, onChange }) {
  const [link, setLink] = useState(null); // 적는 중인 링크. 적는 중이 아니면 null
  const [checking, setChecking] = useState(false); // 고른 파일을 확인하는 중인지
  const [errors, setErrors] = useState([]);
  const inputRef = useRef(null);
  const nextId = useRef(1); // 목록에서 줄을 구별할 번호

  const isFull = videos.length >= MAX_COUNT;
  const add = (video) => onChange((old) => [...old, { id: nextId.current++, ...video }]);

  async function handleFiles(event) {
    const files = [...event.target.files];
    event.target.value = ""; // 같은 파일을 다시 고를 수 있게 비운다
    setErrors([]);
    setChecking(true);
    let count = videos.length;
    let total = totalSize(videos);
    for (const file of files) {
      const reason = await findFileError(file, count, total);
      if (reason) {
        setErrors((old) => [...old, `${file.name}: ${reason}`]);
        continue;
      }
      add({ kind: "file", title: file.name, size: file.size, file });
      count += 1;
      total += file.size;
    }
    setChecking(false);
  }

  function handleLink() {
    const url = link.trim();
    const found = findUrlError(url);
    setErrors(found ? [found] : []);
    if (found) return;
    add({ kind: "link", url });
    setLink(null);
  }

  // Enter를 누르면 가입하지 않고 링크를 더한다
  function handleKeyDown(event) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    handleLink();
  }

  return (
    <div className="video-picker">
      <VideoList videos={videos} onDelete={(video) => onChange((old) => old.filter((v) => v.id !== video.id))} />

      {link !== null && (
        <div className="edit-form">
          <input autoFocus type="url" name="video_link" aria-label="연주 영상 링크" placeholder="https://" maxLength={500} value={link} onChange={(e) => setLink(e.target.value)} onKeyDown={handleKeyDown} />
          <button type="button" className="button small main-button" disabled={isFull || checking} onClick={handleLink}>추가</button>
          <button type="button" className="button small" onClick={() => setLink(null)}>취소</button>
        </div>
      )}

      <input ref={inputRef} type="file" hidden multiple accept="video/mp4,video/quicktime,video/webm" onChange={handleFiles} />
      {!LINK_ONLY && <button type="button" className="button small" disabled={isFull || checking} onClick={() => inputRef.current.click()}>{checking ? "확인하는 중" : "파일 올리기"}</button>}
      <button type="button" className="button small" disabled={isFull || checking || link !== null} onClick={() => setLink("")}>링크 적기</button>
      <VideoLimits videos={videos} />
      <VideoErrors errors={errors} />
    </div>
  );
}
