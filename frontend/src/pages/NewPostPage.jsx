// 5. 세션 구인 글 등록
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { createPost, getMembers } from "../api.js";
import Field from "../components/Field.jsx";
import { SLOTS, sessionLabel, slotLabel } from "../sessions.js";

const keyOf = (slot) => `${slot.session}-${slot.slot_no}`; // 예: "guitar-1"

export default function NewPostPage({ me }) {
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);
  // 고른 자리와 그 자리의 회원 번호. 예: { "guitar-1": "", "drum-1": "2" }. ""이면 구인 필요
  const [people, setPeople] = useState({});
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  const picked = SLOTS.filter((slot) => keyOf(slot) in people);

  useEffect(() => {
    getMembers()
      // 팀장인 나를 맨 위에 둔다
      .then((all) => setMembers([...all.filter((m) => m.id === me.id), ...all.filter((m) => m.id !== me.id)]))
      .catch((e) => setErrors({ form: e.message }));
  }, [me.id]);

  // 칸을 고치기 시작하면 그 칸의 오류 문구를 지운다
  const clearError = (name) => setErrors((old) => ({ ...old, [name]: undefined }));

  // 고른 자리면 빼고, 아니면 더한다
  function toggleSlot(key) {
    clearError("slots");
    clearError("people");
    const next = { ...people };
    if (key in next) {
      delete next[key];
      if (key === "guitar-1") delete next["guitar-2"]; // 기타 1이 없으면 기타 2도 없다
    } else {
      next[key] = "";
    }
    setPeople(next);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const song = form.get("song").trim();
    const artist = form.get("artist").trim();

    const found = {};
    if (!song) found.song = "곡 이름을 적어 주세요";
    if (!artist) found.artist = "가수 이름을 적어 주세요";
    if (picked.length === 0) found.slots = "세션을 1개 이상 골라 주세요";
    else if (!Object.values(people).includes(String(me.id))) found.people = "내가 맡을 자리를 하나 골라 주세요";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSending(true);
    try {
      await createPost({
        song,
        artist,
        song_alias: form.get("song_alias").trim(),
        artist_alias: form.get("artist_alias").trim(),
        comment: form.get("comment").trim(),
        slots: picked.map((slot) => ({ ...slot, member_id: Number(people[keyOf(slot)]) || null })),
      });
      navigate("/posts");
    } catch (e) {
      setErrors({ form: e.message });
      setSending(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} onChange={(e) => clearError(e.target.name)} noValidate>
      <h1>세션 구인 글 등록</h1>
      <Field label="곡 이름" name="song" hint="필수" error={errors.song} maxLength={50} />
      <Field label="곡 다른 표기" name="song_alias" placeholder="예: 크립" hint="선택, 검색할 때 이 이름으로도 찾을 수 있어요" maxLength={100} />
      <Field label="가수 이름" name="artist" hint="필수" error={errors.artist} maxLength={50} />
      <Field label="가수 다른 표기" name="artist_alias" placeholder="예: 라디오헤드" hint="선택, 검색할 때 이 이름으로도 찾을 수 있어요" maxLength={100} />

      <div className="field" role="group" aria-labelledby="slots-label">
        <span id="slots-label" className="label">세션 목록</span>
        <div>
          <div className="slot-chips">
            {SLOTS.map((slot) => {
              const key = keyOf(slot);
              return (
                <button
                  key={key}
                  type="button"
                  className={`chip ${slot.session}`}
                  aria-pressed={key in people}
                  disabled={key === "guitar-2" && !("guitar-1" in people)}
                  onClick={() => toggleSlot(key)}
                >
                  {key in people && "✓ "}{slotLabel(slot)}
                </button>
              );
            })}
          </div>
          <p className={errors.slots ? "error" : "hint"}>{errors.slots || "이 곡에 필요한 세션을 모두 골라 주세요"}</p>
        </div>
      </div>

      {picked.length > 0 && (
        <div className="field" role="group" aria-labelledby="people-label">
          <span id="people-label" className="label">사람 고르기</span>
          <div className="people">
            {picked.map((slot) => {
              const key = keyOf(slot);
              // 다른 자리에 이미 고른 회원인지. 한 사람은 한 자리만 맡는다.
              const isTaken = (id) => Object.entries(people).some(([k, v]) => k !== key && v === String(id));
              return (
                <label key={key}>
                  <span className={`slot-name ${slot.session}`}>{slotLabel(slot)}</span>
                  <select value={people[key]} name="people" onChange={(e) => setPeople({ ...people, [key]: e.target.value })}>
                    <option value="">구인 필요</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id} disabled={isTaken(m.id)}>
                        {m.id === me.id && "나: "}{m.name} ({m.sessions.map(sessionLabel).join(", ")}){isTaken(m.id) && " - 다른 자리에 선택됨"}
                      </option>
                    ))}
                  </select>
                </label>
              );
            })}
            <p className={errors.people ? "error" : "hint"}>{errors.people || "팀장인 나도 꼭 한 자리를 맡아야 해요"}</p>
          </div>
        </div>
      )}

      <div className="field">
        <label htmlFor="comment">멘트</label>
        <div>
          <textarea id="comment" name="comment" rows={3} maxLength={200} placeholder="원하는 지원자, 음역대 등" aria-describedby="comment-help" />
          <p id="comment-help" className="hint">선택, 200자까지</p>
        </div>
      </div>

      {errors.form && <p className="error center" role="alert">{errors.form}</p>}
      <button className="button main-button" disabled={sending}>등록</button>
    </form>
  );
}
