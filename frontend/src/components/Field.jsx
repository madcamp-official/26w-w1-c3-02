// 이름표, 입력 칸, 오류 문구를 한 줄로 묶은 것
export default function Field({ label, name, hint, error, ...inputProps }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <div>
        <input id={name} name={name} aria-invalid={Boolean(error)} aria-describedby={`${name}-help`} {...inputProps} />
        <p id={`${name}-help`} className={error ? "error" : "hint"}>{error || hint}</p>
      </div>
    </div>
  );
}
