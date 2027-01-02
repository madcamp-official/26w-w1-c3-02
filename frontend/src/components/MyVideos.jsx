// 내 정보의 '연주 영상' 줄. 영상 파일과 링크를 합쳐 5개까지 올린다.
import { useEffect, useRef, useState } from "react";
import { addVideoLink, deleteVideo, uploadVideo } from "../api.js";
import { findFileError, MAX_COUNT, MAX_TOTAL, sizeText, totalSize } from "../video.js";
import Popup from "./Popup.jsx";

const findUrlError = (url) => (/^https:\/\/\S+$/.test(url) ? "" : "https://로 시작하는 주소를 적어 주세요");

// onChange: 바뀐 영상 목록을 App에 알린다
export default function MyVideos({ videos, onChange }) {
  const [upload, setUpload] = useState(null); // 올리는 중인 파일 { name, order, percent }. 없으면 null
  const [link, setLink] = useState(null); // 적는 중인 링크. 적는 중이 아니면 null
  const [errors, setErrors] = useState([]);
  const [deleting, setDeleting] = useState(null); // 지울지 묻고 있는 영상
  const inputRef = useRef(null);
  const stopRef = useRef(null); // 올리기를 멈출 때 쓴다

  // 다른 화면으로 가면 올리기를 멈춘다
  useEffect(() => () => stopRef.current?.abort(), []);

  const add = (video) => onChange((old) => [...old, video]);
  const isFull = videos.length >= MAX_COUNT;

  // 고른 파일을 하나씩 차례로 올린다. 하나가 안 되어도 나머지는 계속 올린다.
  async function handleFiles(event) {
    const files = [...event.target.files];
    event.target.value = ""; // 같은 파일을 다시 고를 수 있게 비운다
    const stop = new AbortController();
    stopRef.current = stop;
    setErrors([]);
    let count = videos.length;
    let total = totalSize(videos);

    for (const [i, file] of files.entries()) {
      const order = files.length > 1 ? `(${i + 1}/${files.length}) ` : "";
      setUpload({ name: file.name, order, percent: 0 });
      try {
        const reason = await findFileError(file, count, total);
        if (reason) throw new Error(reason);
        add(await uploadVideo(file, (percent) => setUpload({ name: file.name, order, percent }), stop.signal));
        count += 1;
        total += file.size;
      } catch (e) {
        if (stop.signal.aborted) break;
        setErrors((old) => [...old, `${file.name}: ${e.message}`]);
      }
    }
    setUpload(null);
  }

  async function handleLink(event) {
    event.preventDefault();
    const url = link.trim();
    const found = findUrlError(url);
    setErrors(found ? [found] : []);
    if (found) return;
    try {
      add(await addVideoLink(url));
      setLink(null);
    } catch (e) {
      setErrors([e.message]);
    }
  }

  async function handleDelete() {
    setDeleting(null);
    setErrors([]);
    try {
      await deleteVideo(deleting.id);
      onChange((old) => old.filter((v) => v.id !== deleting.id));
    } catch (e) {
      setErrors([e.message]);
    }
  }

  return (
    <div className="info-row">
      <dt>연주 영상</dt>
      <dd>
        {videos.length > 0 && (
          <ul className="my-list my-videos">
            {videos.map((video) => (
              <li key={video.id}>
                <a href={video.url} target="_blank" rel="noreferrer">{video.kind === "file" ? video.title ?? "올린 영상" : video.url}</a>
                <span className="hint">{video.kind === "file" ? `파일 ${sizeText(video.size)}` : "링크"}</span>
                <button type="button" className="button small" onClick={() => setDeleting(video)}>지우기</button>
              </li>
            ))}
          </ul>
        )}

        {upload && (
          <div className="uploading">
            <span>{upload.order}{upload.name}</span>
            <progress aria-label="영상 올리기" max={100} value={upload.percent} />
            <span>{upload.percent < 100 ? `${upload.percent}%` : "저장하는 중"}</span>
            <button type="button" className="button small" onClick={() => stopRef.current.abort()}>취소</button>
            <p className="hint">다 올릴 때까지 이 화면을 벗어나지 마세요</p>
          </div>
        )}

        {link !== null && (
          <form className="edit-form" onSubmit={handleLink} noValidate>
            <input autoFocus type="url" aria-label="연주 영상 링크" placeholder="https://" maxLength={500} value={link} onChange={(e) => setLink(e.target.value)} />
            <button className="button small main-button">저장</button>
            <button type="button" className="button small" onClick={() => setLink(null)}>취소</button>
          </form>
        )}

        <input ref={inputRef} type="file" hidden multiple accept="video/mp4,video/quicktime,video/webm" onChange={handleFiles} />
        <button type="button" className="button small" disabled={isFull || upload !== null} onClick={() => inputRef.current.click()}>파일 올리기</button>
        <button type="button" className="button small" disabled={isFull || link !== null} onClick={() => setLink("")}>링크 적기</button>
        <p className="hint full">
          영상 {videos.length}/{MAX_COUNT}개 · 파일 합계 {sizeText(totalSize(videos))}/{sizeText(MAX_TOTAL)}
          <br />
          {isFull ? "5개를 모두 채웠어요. 더 올리려면 하나를 지워 주세요." : "파일은 하나에 10분, 2GB까지 올릴 수 있어요. 여러 개를 한 번에 골라도 돼요."}
        </p>
        {errors.length > 0 && <div className="error full" role="alert">{errors.map((text, i) => <p key={i}>{text}</p>)}</div>}

        {deleting && (
          <Popup title="이 영상을 지울까요?" confirmLabel="지우기" onConfirm={handleDelete} onClose={() => setDeleting(null)}>
            <p>{deleting.kind === "file" ? "올린 영상 파일도 함께 지워져요." : "적어 둔 링크가 지워져요."}</p>
          </Popup>
        )}
      </dd>
    </div>
  );
}
