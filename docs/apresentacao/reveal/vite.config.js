import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { resolve } from 'node:path'

// Build estático offline: um único HTML (fontes, dados, capturas e scripts embutidos),
// que abre com duplo clique, sem servidor e sem internet.
//   padrão          -> index.html (15 slides)   -> offline/index.html
//   DECK=tecnico    -> tecnico.html (57 slides, referência técnica) -> offline-tecnico/tecnico.html
const tecnico = process.env.DECK === 'tecnico'

export default defineConfig({
  root: '.',
  base: './',
  plugins: [viteSingleFile({ removeViteModuleLoader: true })],
  build: {
    outDir: tecnico ? 'offline-tecnico' : 'offline',
    emptyOutDir: true,
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    reportCompressedSize: false,
    chunkSizeWarningLimit: 10_000,
    rollupOptions: { input: resolve(import.meta.dirname, tecnico ? 'tecnico.html' : 'index.html') },
  },
  server: { host: '127.0.0.1' },
})
