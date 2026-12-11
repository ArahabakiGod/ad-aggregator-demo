import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Relative base lets the demo build (VITE_DEMO=true) run from /demos/<slug>/.
  base: process.env.VITE_DEMO === 'true' ? './' : '/',
})
