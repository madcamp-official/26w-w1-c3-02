// 연주 영상 화면의 조각들. 마이페이지와 회원가입에서 함께 쓴다.
import { LINK_ONLY, MAX_COUNT, MAX_TOTAL, sizeText, totalSize } from "../video.js";

// 영상 목록. 줄마다 지우기 버튼이 있다
export function VideoList({ videos, onDelete }) {
  if (videos.length === 0) return null;
  return (
    <ul className="my-list my-videos">
      {videos.map((video) => {
        const name = video.kind === "file" ? video.title ?? "올린 영상" : video.url;
        return (
          <li key={video.id}>
            {video.url ? <a href={video.url} target="_blank" rel="noreferrer">{name}</a> : <span>{name}</span>}
            <span className="hint">{video.kind === "file" ? `파일 ${sizeText(video.size)}` : "링크"}</span>
            <button type="button" className="button small" onClick={() => onDelete(video)}>지우기</button>
          </li>
        );
      })}
    </ul>
  );
}

// 지금까지의 개수와 크기, 제한 안내
export function VideoLimits({ videos }) {
  return (
    <p className="hint full">
      영상 {videos.length}/{MAX_COUNT}개{!LINK_ONLY && ` · 파일 합계 ${sizeText(totalSize(videos))}/${sizeText(MAX_TOTAL)}`}
      <br />
      {videos.length >= MAX_COUNT
        ? "5개를 모두 채웠어요. 더 올리려면 하나를 지워 주세요."
        : LINK_ONLY ? "유튜브처럼 영상을 볼 수 있는 주소를 적어 주세요." : "파일은 하나에 10분, 2GB까지 올릴 수 있어요. 여러 개를 한 번에 골라도 돼요."}
    </p>
  );
}

// 올리는 중인 파일 하나. upload: { name, order, percent }
export function UploadProgress({ upload, onCancel }) {
  return (
    <div className="uploading">
      <span>{upload.order}{upload.name}</span>
      <progress aria-label="영상 올리기" max={100} value={upload.percent} />
      <span>{upload.percent < 100 ? `${upload.percent}%` : "저장하는 중"}</span>
      <button type="button" className="button small" onClick={onCancel}>취소</button>
      <p className="hint">다 올릴 때까지 이 화면을 벗어나지 마세요</p>
    </div>
  );
}

export function VideoErrors({ errors }) {
  if (errors.length === 0) return null;
  return <div className="error full" role="alert">{errors.map((text, i) => <p key={i}>{text}</p>)}</div>;
}
