import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // 화면에서 /api로 보내는 요청을 서버(8000번)로 넘겨준다
    proxy: { "/api": "http://127.0.0.1:8000" },
  },
});
