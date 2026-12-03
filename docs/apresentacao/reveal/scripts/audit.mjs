// Auditoria visual e funcional da apresentação (Playwright + Chrome instalado no sistema).
//
//   node scripts/audit.mjs [--out <pasta>] [--url <url>]
//
// Abre o build offline (offline/index.html, via file://), percorre todos os slides em
// 1920×1080 e 1366×768 com todos os fragmentos visíveis, mede overflow, sobreposição com
// o rodapé de fonte, menor corpo de texto, testa fragmentos, Auto-Animate, overview,
// modo do apresentador e movimento reduzido. Salva capturas e um relatório JSON.
import { chromium } from 'playwright-core'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { inspect } from './lib/inspect_layout.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const DECK = resolve(HERE, '..')
const args = process.argv.slice(2)
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d }
const OUT = resolve(opt('--out', resolve(DECK, 'auditoria')))
const URL = opt('--url', pathToFileURL(resolve(DECK, 'offline/index.html')).href)
const EXPECT = Number(opt('--expect', '15')) // número exigido de slides (0 = não verificar)
const CHROME = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
].find((p) => p && existsSync(p))
if (!CHROME) throw new Error('Chrome não encontrado; defina CHROME_PATH')
mkdirSync(resolve(OUT, 'capturas'), { recursive: true })

const report = { url: URL, chrome: CHROME, started: new Date().toISOString(), viewports: {}, functional: {} }

async function openDeck(browser, width, height, extra = '') {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
  const errors = []
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(URL + extra, { waitUntil: 'load' })
  await page.waitForFunction(() => window.__deck?.ready === true, null, { timeout: 30000 })
  await page.evaluate(() => document.fonts.ready)
  return { page, errors }
}

async function walk(browser, width, height) {
  const { page, errors } = await openDeck(browser, width, height)
  const meta = await page.evaluate(() => ({ missingFacts: window.__deck.missingFacts, failedCharts: window.__deck.failedCharts,
    slides: window.__deck.reveal.getSlides().length, horizontal: window.__deck.reveal.getHorizontalSlides().length,
    vertical: document.querySelectorAll('.slides > section > section').length }))
  const coords = await page.evaluate(() => window.__deck.reveal.getSlides().map((s) => window.__deck.reveal.getIndices(s)))
  const slides = []
  for (const c of coords) {
    await page.evaluate(({ h, v }) => { const d = window.__deck.reveal; d.slide(h, v ?? 0); d.navigateFragment(999) }, c)
    await page.waitForTimeout(1300)
    const info = await page.evaluate(inspect)
    const name = `${width}x${height}-${String(c.h).padStart(2, '0')}-${c.v ?? 0}.png`
    await page.screenshot({ path: resolve(OUT, 'capturas', name) })
    info.shot = `capturas/${name}`
    slides.push(info)
  }
  await page.close()
  return { ...meta, consoleErrors: errors, slides }
}

async function functional(browser) {
  const out = {}
  const { page, errors } = await openDeck(browser, 1920, 1080)
  // fragmentos: avançar um a um no slide do E4
  out.fragments = await page.evaluate(async () => {
    const d = window.__deck.reveal
    const target = d.getSlides().find((s) => s.querySelector('[data-chart="e4Scale"]'))
    const { h, v } = d.getIndices(target)
    d.slide(h, v, -1)
    const steps = []
    for (let i = 0; i < 8; i++) {
      steps.push(target.querySelectorAll('.fragment.visible').length)
      const before = d.getIndices()
      d.next()
      const after = d.getIndices()
      if (after.h !== before.h || after.v !== before.v) break
    }
    return { slide: target.id || target.parentElement.id, visibleByStep: steps }
  })
  // auto-animate: modelagem-a → modelagem
  out.autoAnimate = await page.evaluate(async () => {
    const d = window.__deck.reveal
    const a = document.getElementById('paradigmas') || document.getElementById('modelagem-a')
    const { h } = d.getIndices(a)
    d.slide(h, 0, 999)
    await new Promise((r) => setTimeout(r, 300))
    d.slide(h + 1, 0)
    await new Promise((r) => setTimeout(r, 120))
    const during = document.querySelectorAll('[data-auto-animate-target]').length
    const styleTag = !!document.querySelector('style[data-auto-animate]') || [...document.querySelectorAll('style')].some((s) => s.textContent.includes('data-auto-animate-target'))
    await new Promise((r) => setTimeout(r, 1200))
    return { matchedElementsDuringTransition: during, animationStyles: styleTag }
  })
  // overview (Esc) e navegação por teclado
  await page.keyboard.press('Home')
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(300)
  out.keyboardRight = await page.evaluate(() => window.__deck.reveal.getIndices())
  await page.keyboard.press('Escape')
  await page.waitForTimeout(500)
  out.overview = await page.evaluate(() => document.querySelector('.reveal').classList.contains('overview'))
  await page.screenshot({ path: resolve(OUT, 'capturas', 'overview.png') })
  await page.keyboard.press('Escape')
  // modo do apresentador: tecla S abre a janela de notas
  const [popup] = await Promise.all([
    page.waitForEvent('popup', { timeout: 10000 }).catch(() => null),
    page.keyboard.press('s'),
  ])
  if (popup) {
    await popup.waitForLoadState('load')
    await popup.waitForTimeout(2500)
    out.speakerView = await popup.evaluate(() => ({
      title: document.title,
      notes: (document.querySelector('.speaker-controls-notes .value')?.textContent || '').trim().slice(0, 120),
      hasCurrent: !!document.querySelector('#current-slide iframe'), hasUpcoming: !!document.querySelector('#upcoming-slide iframe'),
      timer: !!document.querySelector('.speaker-controls-time'),
    }))
    await popup.setViewportSize({ width: 1600, height: 900 })
    await popup.screenshot({ path: resolve(OUT, 'capturas', 'modo-apresentador.png') })
    await popup.close()
  } else out.speakerView = null
  out.consoleErrors = errors
  await page.close()
  // movimento reduzido
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1366, height: 768 } })
  const p2 = await ctx.newPage()
  await p2.goto(URL, { waitUntil: 'load' })
  await p2.waitForFunction(() => window.__deck?.ready === true)
  out.reducedMotion = await p2.evaluate(() => ({ flag: window.__deck.reduced, transition: window.__deck.reveal.getConfig().transition,
    autoAnimate: window.__deck.reveal.getConfig().autoAnimate }))
  await ctx.close()
  // sem avanço automático
  out.autoSlide = (await (async () => { const { page: p } = await openDeck(browser, 1366, 768); const v = await p.evaluate(() => window.__deck.reveal.getConfig().autoSlide); await p.close(); return v })())
  return out
}

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] })
try {
  for (const [w, h] of [[1920, 1080], [1366, 768]]) report.viewports[`${w}x${h}`] = await walk(browser, w, h)
  report.functional = await functional(browser)
} finally {
  await browser.close()
}
report.finished = new Date().toISOString()
writeFileSync(resolve(OUT, 'auditoria.json'), JSON.stringify(report, null, 1))

// resumo no terminal
for (const [vp, r] of Object.entries(report.viewports)) {
  const withIssues = r.slides.filter((s) => s.issues.length)
  const minFont = Math.min(...r.slides.map((s) => s.minFont ?? 99))
  console.log(`${vp}: ${r.slides.length} slides (${r.horizontal} horizontais, ${r.vertical} verticais) · fatos ausentes ${r.missingFacts.length} · gráficos com falha ${r.failedCharts.length} · erros de console ${r.consoleErrors.length} · slides com problemas ${withIssues.length} · menor corpo ${minFont}px (quadro 1920)`)
  for (const s of withIssues) console.log(`  [${s.h}/${s.v}] ${s.id} ${s.title.slice(0, 50)} → ${JSON.stringify(s.issues.slice(0, 4))}`)
  const noNotes = r.slides.filter((s) => !s.notes)
  if (noNotes.length) console.log(`  sem notas: ${noNotes.map((s) => `${s.h}/${s.v}`).join(', ')}`)
}
console.log('funcional:', JSON.stringify(report.functional, null, 1))
for (const [vp, r] of Object.entries(report.viewports)) {
  if (EXPECT && (r.slides.length !== EXPECT || r.vertical !== 0)) {
    console.error(`FALHA ${vp}: esperados ${EXPECT} slides sem verticais; há ${r.slides.length} (${r.vertical} verticais)`)
    process.exitCode = 1
  }
}
