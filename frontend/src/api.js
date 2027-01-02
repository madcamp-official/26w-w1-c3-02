// 서버와 주고받는 함수를 모아둔 파일. 주소는 API 문서와 같다.

const TRY_LATER = "잠시 후 다시 시도해 주세요";

// 실패하면 status(결과 번호)와 message(안내 문구)가 담긴 오류를 낸다
function makeError(status, message) {
  if (status === 401) window.dispatchEvent(new Event("need-login")); // App.jsx가 받아서 로그인 화면으로 보낸다
  return Object.assign(new Error(message), { status });
}

async function request(method, path, body) {
  let response;
  try {
    response = await fetch(path, {
      method,
      headers: body ? { "Content-Type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw makeError(0, TRY_LATER); // 서버에 연결되지 않음
  }
  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (response.ok) return data;
  if (response.status === 422) throw makeError(422, "입력한 내용을 다시 확인해 주세요");
  throw makeError(response.status, typeof data?.detail === "string" ? data.detail : TRY_LATER);
}

export const signup = (values) => request("POST", "/api/signup", values);
export const login = (email, password, keep) => request("POST", "/api/login", { email, password, keep });
export const logout = () => request("POST", "/api/logout");
export const getMe = () => request("GET", "/api/me");
export const getMembers = () => request("GET", "/api/members");
export const getPosts = (sort, session) => request("GET", `/api/posts?sort=${sort}${session ? `&session=${session}` : ""}`);
export const createPost = (values) => request("POST", "/api/posts", values);
export const applyToSlot = (slotId) => request("POST", `/api/slots/${slotId}/applications`);
export const cancelApplication = (id) => request("DELETE", `/api/applications/${id}`);
export const updateMe = (values) => request("PATCH", "/api/me", values);

export const addVideoLink = (url) => request("POST", "/api/me/videos/link", { url });
export const deleteVideo = (id) => request("DELETE", `/api/me/videos/${id}`);

// 영상 파일 올리기. fetch는 얼마나 올렸는지 알 수 없어서 XMLHttpRequest를 쓴다.
// onProgress: 올린 비율(0~100)을 받는 함수, signal: 중간에 멈출 때 쓰는 신호
export function uploadVideo(file, onProgress, signal) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(makeError(0, TRY_LATER));
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/me/videos/file");
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.setRequestHeader("X-File-Name", encodeURIComponent(file.name));
    xhr.responseType = "json";
    xhr.upload.onprogress = (e) => onProgress(Math.floor((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status === 201 ? resolve(xhr.response) : reject(makeError(xhr.status, xhr.response?.detail ?? TRY_LATER)));
    xhr.onerror = xhr.onabort = () => reject(makeError(0, TRY_LATER));
    signal.addEventListener("abort", () => xhr.abort());
    xhr.send(file);
  });
}

export const getMyPosts = () => request("GET", "/api/me/posts");
export const deletePost = (id) => request("DELETE", `/api/posts/${id}`);
export const acceptApplication = (id) => request("POST", `/api/applications/${id}/accept`);
export const rejectApplication = (id) => request("POST", `/api/applications/${id}/reject`);
export const deleteDecision = (id) => request("DELETE", `/api/me/decisions/${id}`);
export const removeMember = (slotId) => request("DELETE", `/api/slots/${slotId}/member`);
export const getMyApplications = () => request("GET", "/api/me/applications");
export const getUnread = () => request("GET", "/api/me/unread");
export const clearUnread = () => request("DELETE", "/api/me/unread");
export const getMyNotifications = () => request("GET", "/api/me/notifications");
export const deleteNotification = (id) => request("DELETE", `/api/notifications/${id}`);
