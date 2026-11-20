import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Đọc file .env ở thư mục gốc của dự án (thư mục cha ..)
  const envDir = path.resolve(__dirname, '..');
  const env = loadEnv(mode, envDir, '');

  return {
    envDir: '..',
    plugins: [react(), tailwindcss()],
    define: {
      // Đảm bảo client có thể đọc được GOOGLE_CLIENT_ID trực tiếp từ .env gốc
      'import.meta.env.VITE_GOOGLE_CLIENT_ID': JSON.stringify(
        env.VITE_GOOGLE_CLIENT_ID || env.GOOGLE_CLIENT_ID || ''
      ),
      'import.meta.env.VITE_API_BASE_URL': JSON.stringify(
        env.VITE_API_BASE_URL || 'http://localhost:8081/api'
      ),
    },
    server: {
      proxy: {
        '/uploads': {
          target: 'http://localhost:8081',
          changeOrigin: true,
        },
      },
    },
  };
});

