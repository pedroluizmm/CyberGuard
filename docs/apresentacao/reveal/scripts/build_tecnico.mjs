// Reconstrói uma versão de referência: node scripts/build_tecnico.mjs [tecnico|anterior]
//   tecnico  -> 57 slides (tecnico.html) em offline-tecnico/
//   anterior -> 15 slides da versão anterior (anterior-15.html) em offline-anterior/
import { build } from 'vite'
process.env.DECK = process.argv[2] || 'tecnico'
await build()
