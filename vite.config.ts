import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/insta-carousel/', // ВАЖНО: Должно совпадать с именем репозитория
})