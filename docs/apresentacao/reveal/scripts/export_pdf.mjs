// PDF de contingência a partir do build offline, no modo de impressão do próprio Reveal.
//
//   node scripts/export_pdf.mjs            -> export/CyberGuard_Reveal.pdf (todos os fragmentos visíveis)
//   node scripts/export_pdf.mjs --notes    -> export/CyberGuard_Reveal_com_notas.pdf (notas em página separada)
import { chromium } from 'playwright-core'
import { existsSync, mkdirSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const DECK = resolve(HERE, '..')
const notes = process.argv.includes('--notes')
const html = resolve(DECK, 'offline/index.html')
if (!existsSync(html)) throw new Error('offline/index.html ausente: rode npm run build antes')
const out = resolve(DECK, 'export', notes ? 'CyberGuard_Reveal_com_notas.pdf' : 'CyberGuard_Reveal.pdf')
mkdirSync(dirname(out), { recursive: true })
const CHROME = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium']
  .find((p) => p && existsSync(p))
if (!CHROME) throw new Error('Chrome não encontrado; defina CHROME_PATH')

const browser = await chromium.launch({ executablePath: CHROME, headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(pathToFileURL(html).href + (notes ? '?print-pdf&notes=1' : '?print-pdf'), { waitUntil: 'load' })
  await page.waitForFunction(() => window.__deck?.ready === true, null, { timeout: 60000 })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() => document.querySelectorAll('.pdf-page').length > 0, null, { timeout: 60000 })
  await page.waitForTimeout(1500)
  const pages = await page.evaluate(() => document.querySelectorAll('.pdf-page').length)
  if (errors.length) throw new Error('erros na página: ' + errors.join(' | '))
  // cada slide ocupa uma página (duas com notas); limitar evita uma página em branco no fim
  await page.pdf({ path: out, width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true,
    pageRanges: `1-${notes ? pages * 2 : pages}`,
    margin: { top: 0, right: 0, bottom: 0, left: 0 } })
  console.log(`${out} · ${pages} slides · ${(statSync(out).size / 1e6).toFixed(1)} MB`)
} finally {
  await browser.close()
}
