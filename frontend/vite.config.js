import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Render에서 빌드하면 영상 파일 올리기를 숨긴다. Render는 다시 켜질 때 올린 파일을 지운다.
  define: { "import.meta.env.LINK_ONLY": JSON.stringify(Boolean(process.env.RENDER)) },
  server: {
    // 화면에서 /api로 보내는 요청을 서버(8000번)로 넘겨준다
    proxy: { "/api": "http://127.0.0.1:8000" },
  },
});
