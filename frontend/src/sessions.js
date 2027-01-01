// 세션 이름. 서버와는 영어로 주고받고 화면에는 한글로 보여준다.
export const SESSIONS = [
  { code: "vocal", label: "보컬" },
  { code: "guitar", label: "기타" },
  { code: "drum", label: "드럼" },
  { code: "keyboard", label: "건반" },
  { code: "bass", label: "베이스" },
];

// 코드를 한글 이름으로 바꾼다. 예: "drum" → "드럼"
export const sessionLabel = (code) => SESSIONS.find((s) => s.code === code).label;

// 구인 글에 넣을 수 있는 자리 6개. 기타만 두 자리다.
export const SLOTS = [
  { session: "guitar", slot_no: 1 },
  { session: "guitar", slot_no: 2 },
  { session: "drum", slot_no: 1 },
  { session: "keyboard", slot_no: 1 },
  { session: "bass", slot_no: 1 },
  { session: "vocal", slot_no: 1 },
];

// 자리 이름. 예: "기타 1", "드럼"
export const slotLabel = ({ session, slot_no }) =>
  session === "guitar" ? `기타 ${slot_no}` : sessionLabel(session);
