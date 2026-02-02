import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import process from 'node:process'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Загружаем переменные из .env файлов
  const env = loadEnv(mode, process.cwd(), '');
  
  return {
    plugins: [react()],
    // Важно для GitHub Pages: использовать относительные пути
    base: './',
    define: {
      // Пробрасываем VITE_API_KEY в process.env.API_KEY, чтобы код сервиса работал без изменений
      'process.env.API_KEY': JSON.stringify(env.VITE_API_KEY)
    }
  }
})