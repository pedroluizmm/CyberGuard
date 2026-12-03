import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { resolve } from 'node:path'

// Build estático offline: um único HTML (fontes, dados, capturas e scripts embutidos),
// que abre com duplo clique, sem servidor e sem internet.
//   padrão          -> index.html (15 slides, versão com animações) -> offline/index.html
//   DECK=anterior   -> anterior-15.html (15 slides, versão anterior) -> offline-anterior/anterior-15.html
//   DECK=tecnico    -> tecnico.html (57 slides, referência técnica)  -> offline-tecnico/tecnico.html
const DECKS = { tecnico: ['offline-tecnico', 'tecnico.html'], anterior: ['offline-anterior', 'anterior-15.html'] }
const [outDir, entry] = DECKS[process.env.DECK] || ['offline', 'index.html']

export default defineConfig({
  root: '.',
  base: './',
  plugins: [viteSingleFile({ removeViteModuleLoader: true })],
  build: {
    outDir,
    emptyOutDir: true,
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    reportCompressedSize: false,
    chunkSizeWarningLimit: 10_000,
    rollupOptions: { input: resolve(import.meta.dirname, entry) },
  },
  server: { host: '127.0.0.1' },
})
