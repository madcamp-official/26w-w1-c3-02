// 좋아하는 장르를 여러 개 고르는 버튼들. 회원가입과 마이페이지에서 쓴다.
import { GENRES } from "../genres.js";

// picked: 고른 장르의 코드 목록, other: '그 외 장르'에 직접 적은 이름
export default function GenrePicker({ picked, onChange, other, onOtherChange }) {
  // 고른 장르면 빼고, 아니면 더한다
  function toggle(code) {
    onChange(picked.includes(code) ? picked.filter((g) => g !== code) : [...picked, code]);
    if (code === "etc") onOtherChange(""); // 풀었다가 다시 고르면 빈칸부터 시작한다
  }

  return (
    <div className="chips">
      {GENRES.map(({ code, label }) => (
        <button key={code} type="button" className="chip genre-chip" aria-pressed={picked.includes(code)} onClick={() => toggle(code)}>
          {picked.includes(code) && "✓ "}{label}
        </button>
      ))}
      {picked.includes("etc") && (
        <input
          className="genre-other"
          value={other}
          onChange={(e) => onOtherChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // Enter로 바로 가입되지 않게 막는다
          placeholder="예: 시티팝, 포크"
          aria-label="그 외 장르 직접 입력"
          maxLength={30}
          autoFocus
        />
      )}
    </div>
  );
}
