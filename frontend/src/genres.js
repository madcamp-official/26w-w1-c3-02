// 좋아하는 장르. 서버(backend/models.py의 GENRES)와 코드와 순서가 같다.
export const GENRES = [
  { code: "rock", label: "록" },
  { code: "indie", label: "인디" },
  { code: "metal", label: "메탈" },
  { code: "punk", label: "펑크 록" },
  { code: "ballad", label: "발라드" },
  { code: "kpop", label: "K-POP" },
  { code: "jpop", label: "J-POP / J-록" },
  { code: "pop", label: "팝" },
  { code: "jazz", label: "재즈 / 블루스" },
  { code: "rnb", label: "R&B / 펑크(Funk)" },
  { code: "etc", label: "그 외 장르" },
];

// 코드를 한글 이름으로 바꾼다. 예: "rock" → "록"
// other: '그 외 장르'에 직접 적은 이름. 적었으면 그 이름을 보여준다
export const genreLabel = (code, other) => (code === "etc" && other) || GENRES.find((g) => g.code === code).label;
