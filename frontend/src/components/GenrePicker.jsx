// 좋아하는 장르를 여러 개 고르는 버튼들. 회원가입과 마이페이지에서 쓴다.
import { GENRES } from "../genres.js";

// picked: 고른 장르의 코드 목록
export default function GenrePicker({ picked, onChange }) {
  // 고른 장르면 빼고, 아니면 더한다
  const toggle = (code) => onChange(picked.includes(code) ? picked.filter((g) => g !== code) : [...picked, code]);

  return (
    <div className="chips">
      {GENRES.map(({ code, label }) => (
        <button key={code} type="button" className="chip genre-chip" aria-pressed={picked.includes(code)} onClick={() => toggle(code)}>
          {picked.includes(code) && "✓ "}{label}
        </button>
      ))}
    </div>
  );
}
