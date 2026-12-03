// Reconstrói a versão técnica de referência (57 slides, tecnico.html) em offline-tecnico/.
import { build } from 'vite'
process.env.DECK = 'tecnico'
await build()
