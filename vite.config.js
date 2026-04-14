import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      usePolling: true, // هذا الخيار هو الحل السحري لمستخدمي ويندوز
      interval: 100    // تفقد التغييرات كل 100 ملي ثانية
    }
  }
})