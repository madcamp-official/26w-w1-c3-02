// 내 정보의 '연주 영상' 줄. 영상 파일을 올리거나 링크를 적는다.
import { useEffect, useRef, useState } from "react";
import { updateMe, uploadVideo } from "../api.js";
import EditableRow from "./EditableRow.jsx";
import Popup from "./Popup.jsx";

const MAX_SECONDS = 10 * 60 + 30; // 10분. 조금 넘는 것은 괜찮다
const MAX_SIZE = 2 * 1024 ** 3; // 2GB. 서버와 같은 값

const findUrlError = (url) => (url && !/^https:\/\/\S+$/.test(url) ? "https://로 시작하는 주소를 적어 주세요" : "");

// 올리기 전에 영상을 살짝 열어 보고, 올릴 수 없으면 이유를 돌려준다
function findFileError(file) {
  if (!["video/mp4", "video/quicktime", "video/webm"].includes(file.type)) return "mp4, mov, webm 영상만 올릴 수 있어요";
  if (file.size > MAX_SIZE) return "2GB까지 올릴 수 있어요";

  return new Promise((resolve) => {
    const video = document.createElement("video");
    const finish = (reason) => {
      URL.revokeObjectURL(video.src);
      resolve(reason);
    };
    video.preload = "metadata";
    video.onerror = () => finish("이 브라우저에서 재생할 수 없는 영상이에요. mp4로 바꿔서 올려 주세요");
    video.onloadedmetadata = () => {
      if (video.videoWidth === 0) video.onerror(); // 소리만 나오고 화면이 안 나오는 영상
      else if (Number.isFinite(video.duration) && video.duration > MAX_SECONDS) finish("10분까지 올릴 수 있어요");
      else finish("");
    };
    video.src = URL.createObjectURL(file);
  });
}

export default function VideoRow({ me, onChange }) {
  const [percent, setPercent] = useState(null); // 얼마나 올렸는지. 올리는 중이 아니면 null
  const [error, setError] = useState("");
  const [asking, setAsking] = useState(false); // 지울지 묻는 팝업이 떠 있는지
  const inputRef = useRef(null);
  const stopRef = useRef(null); // 올리기를 멈출 때 쓴다

  // 다른 화면으로 가면 올리기를 멈춘다
  useEffect(() => () => stopRef.current?.abort(), []);

  const save = async (video_url) => {
    onChange(await updateMe({ video_url }));
    setError("");
  };

  async function handleFile(event) {
    const file = event.target.files[0];
    event.target.value = ""; // 같은 파일을 다시 고를 수 있게 비운다
    if (!file) return;

    const found = await findFileError(file);
    setError(found);
    if (found) return;

    const stop = new AbortController();
    stopRef.current = stop;
    setPercent(0);
    try {
      const { video_url } = await uploadVideo(file, setPercent, stop.signal);
      onChange({ ...me, video_url });
    } catch (e) {
      if (!stop.signal.aborted) setError(e.message);
    }
    setPercent(null);
  }

  async function handleDelete() {
    setAsking(false);
    try {
      await save(null);
    } catch (e) {
      setError(e.message);
    }
  }

  if (percent !== null) {
    return (
      <div className="info-row">
        <dt>연주 영상</dt>
        <dd>
          <progress aria-label="영상 올리기" max={100} value={percent} />
          <span>{percent < 100 ? `${percent}%` : "저장하는 중"}</span>
          <button type="button" className="button small" onClick={() => stopRef.current.abort()}>취소</button>
          <p className="hint">다 올릴 때까지 이 화면을 벗어나지 마세요</p>
        </dd>
      </div>
    );
  }

  const isFile = me.video_url?.startsWith("/api/videos/"); // 링크가 아니라 올린 파일인지
  const after = (
    <>
      {me.video_url && <button type="button" className="button small" onClick={() => setAsking(true)}>지우기</button>}
      <p className={error ? "error video-help" : "hint video-help"} role={error ? "alert" : undefined}>{error || "영상 파일(10분, 2GB까지)을 올리거나 링크를 적어 주세요"}</p>
      {asking && (
        <Popup title="연주 영상을 지울까요?" confirmLabel="지우기" onConfirm={handleDelete} onClose={() => setAsking(false)}>
          <p>{isFile ? "올린 영상 파일도 함께 지워져요." : "적어 둔 링크가 지워져요."}</p>
        </Popup>
      )}
    </>
  );
  return (
    <EditableRow label="연주 영상" editLabel="링크 적기" value={isFile ? "" : me.video_url} type="url" placeholder="https://" maxLength={500} findError={findUrlError} onSave={save} after={after}>
      {me.video_url ? <a href={me.video_url} target="_blank" rel="noreferrer">{isFile ? "올린 영상 보기" : "영상 링크"}</a> : <span className="hint">아직 없어요</span>}
      <input ref={inputRef} type="file" hidden accept="video/mp4,video/quicktime,video/webm" onChange={handleFile} />
      <button type="button" className="button small" onClick={() => inputRef.current.click()}>파일 올리기</button>
    </EditableRow>
  );
}
