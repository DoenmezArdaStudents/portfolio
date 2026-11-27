import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build`         → normales, optimiertes Production-Build (dist/)
// `npm run build:single`  → alles in EINER index.html (z. B. zum Verschicken / für Vorschauen)
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), mode === 'single' ? viteSingleFile() : null],
  build: {
    outDir: mode === 'single' ? 'dist-single' : 'dist',
  },
}))
