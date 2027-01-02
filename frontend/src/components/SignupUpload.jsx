// 가입한 다음, 고른 영상 파일을 올리는 화면.
// 파일은 로그인한 회원만 올릴 수 있어서, 방금 만든 계정으로 잠깐 로그인했다가 다 올리면 로그아웃한다.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { login, logout, uploadVideo } from "../api.js";
import { UploadProgress, VideoErrors } from "./VideoParts.jsx";

// account: 방금 가입한 { email, password }, onLogin: 로그인한 직후, onDone: 모두 올렸을 때
export default function SignupUpload({ account, files, onLogin, onDone }) {
  const [upload, setUpload] = useState(null); // 올리는 중인 파일 { name, order, percent }
  const [failed, setFailed] = useState(null); // 올리지 못한 파일과 이유. 아직 올리는 중이면 null
  const stopRef = useRef(null);

  useEffect(() => {
    const stop = new AbortController();
    stopRef.current = stop;
    let left = false; // 다른 화면으로 갔는지
    const warn = (event) => event.preventDefault(); // 창을 닫으려고 하면 브라우저가 한 번 묻는다
    window.addEventListener("beforeunload", warn);

    async function uploadAll() {
      const errors = [];
      try {
        await login(account.email, account.password, false);
        onLogin();
        for (const [i, { file }] of files.entries()) {
          const order = files.length > 1 ? `(${i + 1}/${files.length}) ` : "";
          const show = (percent) => setUpload({ name: file.name, order, percent });
          show(0);
          try {
            await uploadVideo(file, show, stop.signal);
          } catch (e) {
            errors.push(`${file.name}: ${stop.signal.aborted ? "취소했어요" : e.message}`);
          }
        }
        await logout().catch(() => {});
      } catch (e) { // 로그인하지 못하면 하나도 올릴 수 없다
        errors.push(...files.map(({ file }) => `${file.name}: ${e.message}`));
      }
      window.removeEventListener("beforeunload", warn);
      if (left) return;
      if (errors.length === 0) onDone();
      else setFailed(errors);
    }
    uploadAll();

    return () => {
      left = true;
      stop.abort();
      window.removeEventListener("beforeunload", warn);
    };
  }, []); // 처음 한 번만 한다

  if (failed) {
    return (
      <section className="form">
        <h1>가입했어요</h1>
        <p>올리지 못한 영상이 있어요. 로그인한 뒤 마이페이지에서 다시 올릴 수 있어요.</p>
        <VideoErrors errors={failed} />
        <Link to="/login" className="button main-button">로그인하러 가기</Link>
      </section>
    );
  }
  return (
    <section className="form">
      <h1>영상을 올리는 중</h1>
      <p>가입은 끝났어요. 영상까지 올리면 로그인 페이지로 이동해요.</p>
      {upload && <UploadProgress upload={upload} onCancel={() => stopRef.current.abort()} />}
    </section>
  );
}
