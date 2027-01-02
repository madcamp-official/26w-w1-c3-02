// React를 켜는 파일. 고칠 일이 거의 없다.
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.jsx";
import "@fontsource/noto-sans/latin-900.css"; // 영어 제목에 쓰는 글씨체 (style.css의 .logo-font)
import "./style.css";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
