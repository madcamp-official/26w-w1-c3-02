// 연주 영상의 제한과 검사. 제한은 서버(backend/videos.py)와 같은 값이다.
const GB = 1024 ** 3;
export const LINK_ONLY = import.meta.env.LINK_ONLY; // 배포한 사이트에서는 링크만 받는다 (vite.config.js)
export const MAX_COUNT = 5; // 파일과 링크를 합친 개수
const MAX_SIZE = 2 * GB; // 파일 하나
export const MAX_TOTAL = 5 * GB; // 파일을 모두 더한 크기
const MAX_SECONDS = 10 * 60 + 30; // 10분. 조금 넘는 것은 괜찮다

export const totalSize = (videos) => videos.reduce((sum, video) => sum + (video.size ?? 0), 0);
export const sizeText = (size) => (size >= GB ? `${+(size / GB).toFixed(1)}GB` : `${Math.ceil(size / 1024 ** 2)}MB`);

export const findUrlError = (url) => (/^https:\/\/\S+$/.test(url) ? "" : "https://로 시작하는 주소를 적어 주세요");

// 올리기 전에 영상을 살짝 열어 보고, 올릴 수 없으면 이유를, 괜찮으면 ""를 돌려준다.
// count와 total: 지금까지 올린 영상의 개수와 크기 합계
export function findFileError(file, count, total) {
  if (count >= MAX_COUNT) return `영상은 ${MAX_COUNT}개까지 올릴 수 있어요`;
  if (!["video/mp4", "video/quicktime", "video/webm"].includes(file.type)) return "mp4, mov, webm 영상만 올릴 수 있어요";
  if (file.size > MAX_SIZE) return "파일 하나는 2GB까지 올릴 수 있어요";
  if (total + file.size > MAX_TOTAL) return "파일은 모두 합쳐 5GB까지 올릴 수 있어요";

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
