import { reactRouter } from '@react-router/dev/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  // Gói Phosphor vào bản build server để chỉ lấy đúng các icon đang dùng.
  // Nếu để ngoài, Node phải nạp cả thư viện (hàng nghìn module, ~6s trên Windows) làm prerender quá thời gian chờ.
  ssr: { noExternal: ['@phosphor-icons/react'] },
});
