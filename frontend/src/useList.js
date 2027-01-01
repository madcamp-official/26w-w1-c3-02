// 마이페이지의 목록들이 함께 쓰는 기능: 목록 받기, 버튼을 누른 뒤 새로 받기, 오류 문구
import { useEffect, useState } from "react";

// getList: 서버에서 목록을 받아 오는 함수 (api.js에 있는 것)
export function useList(getList) {
  const [list, setList] = useState(null); // 아직 못 받았으면 null
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false); // 처리하는 동안 버튼을 막는다

  const load = () => getList().then(setList).catch((e) => setError(e.message));

  useEffect(() => { load(); }, []);

  // action을 하고, 성공하든 실패하든 목록을 새로 받아서 지금 상태를 보여준다
  async function run(action) {
    setSending(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e.message);
    }
    await load();
    setSending(false);
  }

  return { list, error, sending, run };
}
