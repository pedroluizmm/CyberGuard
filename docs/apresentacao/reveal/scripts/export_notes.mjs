// Roteiro dos apresentadores a partir das notas (<aside class="notes">) do index.html.
//   node scripts/export_notes.mjs  -> ROTEIRO.md
// O roteiro é derivado: edite as notas no index.html e regenere. Valores ligados a dados
// (<span data-f>) são resolvidos com os mesmos fatos dos slides.
import { chromium } from 'playwright-core'
import { existsSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const DECK = resolve(HERE, '..')
const html = resolve(DECK, 'offline/index.html')
if (!existsSync(html)) throw new Error('offline/index.html ausente: rode npm run build antes')
const CHROME = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium']
  .find((p) => p && existsSync(p))
const browser = await chromium.launch({ executablePath: CHROME, headless: true })
const page = await browser.newPage()
await page.goto(pathToFileURL(html).href, { waitUntil: 'load' })
await page.waitForFunction(() => window.__deck?.ready === true)
const slides = await page.evaluate(() => {
  const d = window.__deck.reveal
  const md = (el) => {
    const walk = (n) => [...n.childNodes].map((c) => {
      if (c.nodeType === 3) return c.textContent.replace(/\s+/g, ' ')
      const t = c.tagName
      const inner = walk(c)
      if (t === 'STRONG' || t === 'B') return `**${inner.trim()}**`
      if (t === 'EM' || t === 'I') return `*${inner.trim()}*`
      if (t === 'CODE' || t === 'KBD') return '`' + inner.trim() + '`'
      if (t === 'LI') return `\n- ${inner.trim()}`
      if (t === 'P') return `\n\n${inner.trim()}`
      if (t === 'BR') return '\n'
      return inner
    }).join('')
    return walk(el).replace(/\n{3,}/g, '\n\n').trim()
  }
  return d.getSlides().map((s) => {
    const { h, v } = d.getIndices(s)
    const title = (s.querySelector('h1, h2')?.textContent || '').replace(/\s+/g, ' ').trim()
    const kicker = (s.querySelector('.kicker')?.textContent || '').replace(/\s+/g, ' ').trim()
    const notes = s.querySelector('aside.notes')
    return { h: h + 1, v: (v || 0) + 1, vertical: !!v, title, kicker, notes: notes ? md(notes) : '' }
  })
})
await browser.close()
let out = `# CyberGuard · Roteiro dos apresentadores\n\n`
out += `> Gerado de \`index.html\` por \`npm run notes\`. Não edite à mão: edite as notas e regenere.\n`
out += `> 15 slides, sem verticais. Cada slide tem uma animação de 3–6 s que começa sozinha ao entrar e para no estado final;\n`
out += `> [Animação] marca o trecho a narrar enquanto ela roda. A tecla R repete a animação; não há avanço automático.\n\n`
for (const s of slides) {
  out += `## ${s.h}${s.vertical ? '.' + s.v : ''} · ${s.title || s.kicker}${s.vertical ? ' ↓' : ''}\n\n`
  if (s.kicker && s.title) out += `*${s.kicker}*\n\n`
  out += (s.notes || '_(sem notas)_') + '\n\n'
}
writeFileSync(resolve(DECK, 'ROTEIRO.md'), out)
console.log(`ROTEIRO.md · ${slides.length} slides · ${slides.filter((s) => !s.notes).length} sem notas`)
