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

// Inspeção de layout do slide atual (todos os fragmentos visíveis).
const inspect = () => {
  const deck = window.__deck.reveal
  const slide = deck.getCurrentSlide()
  const sr = slide.getBoundingClientRect()
  const scale = sr.width / 1920
  const issues = []
  const frame = slide.querySelector(':scope > .frame')
  const source = slide.querySelector(':scope > .source')
  const srcRect = source?.getBoundingClientRect()
  let minFont = Infinity
  const all = slide.querySelectorAll('.frame *')
  for (const el of all) {
    const cs = getComputedStyle(el)
    if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) continue
    if (el.closest('.fragment.fade-out')) continue
    const r = el.getBoundingClientRect()
    if (!r.width || !r.height) continue
    const tag = el.tagName.toLowerCase()
    const label = `${tag}${el.className && typeof el.className === 'string' ? '.' + el.className.split(' ').slice(0, 2).join('.') : ''}`
    if (r.right > sr.right + 2 * scale || r.bottom > sr.bottom + 2 * scale || r.left < sr.left - 2 * scale) {
      issues.push({ kind: 'fora-do-quadro', el: label, text: (el.textContent || '').trim().slice(0, 60),
        dx: Math.round((r.right - sr.right) / scale), dy: Math.round((r.bottom - sr.bottom) / scale) })
    }
    if (srcRect && !el.closest('.source')) {
      const overlapsX = r.left < srcRect.right && r.right > srcRect.left
      // só elementos-folha de texto ou gráficos contam como colisão
      const leaf = !el.children.length || tag === 'svg' || tag === 'img'
      if (leaf && overlapsX && r.bottom > srcRect.top + 2 * scale && r.top < srcRect.bottom) {
        issues.push({ kind: 'colide-com-fonte', el: label, text: (el.textContent || '').trim().slice(0, 60),
          dy: Math.round((r.bottom - srcRect.top) / scale) })
      }
    }
    if (['p', 'li', 'td', 'th', 'span', 'dd', 'dt', 'h2', 'h3', 'code', 'a'].includes(tag) && el.textContent.trim()) {
      minFont = Math.min(minFont, parseFloat(cs.fontSize))
    }
    if (['p', 'li', 'td', 'h2', 'h3', 'div'].includes(tag) && cs.overflow !== 'visible' && el.scrollHeight > el.clientHeight + 2) {
      issues.push({ kind: 'texto-cortado', el: label })
    }
    if (tag === 'code' && el.parentElement?.tagName === 'PRE') {
      if (cs.display === 'inline') issues.push({ kind: 'codigo-inline', el: label })
      if (el.scrollWidth > el.clientWidth + 2) issues.push({ kind: 'codigo-cortado', el: label, excesso_px: Math.round((el.scrollWidth - el.clientWidth)) })
    }
  }
  // texto SVG: menor corpo efetivo em px do quadro
  slide.querySelectorAll('svg text').forEach((t) => {
    const fs = parseFloat(getComputedStyle(t).fontSize)
    const svg = t.ownerSVGElement
    const vb = svg.viewBox.baseVal
    const k = vb && vb.width ? svg.getBoundingClientRect().width / scale / vb.width : 1
    if (t.textContent.trim()) minFont = Math.min(minFont, fs * k)
  })
  // contraste WCAG do texto sobre o fundo efetivo (fundo do slide: data-background-color ou Carbon)
  const rgb = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 } }
  const lum = ({ r, g, b }) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
  const hex = (h) => ({ r: parseInt(h.slice(1, 3), 16), g: parseInt(h.slice(3, 5), 16), b: parseInt(h.slice(5, 7), 16), a: 1 })
  const slideBg = hex((slide.dataset.backgroundColor || slide.parentElement.dataset?.backgroundColor || '#101820').padEnd(7, '0'))
  const bgOf = (el) => {
    const layers = []
    for (let n = el; n && n !== slide.parentElement; n = n.parentElement) {
      if (n instanceof SVGElement && n.tagName !== 'svg') continue
      const c = rgb(getComputedStyle(n).backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break }
    }
    let base = slideBg
    for (const c of layers.reverse()) base = { r: c.r * c.a + base.r * (1 - c.a), g: c.g * c.a + base.g * (1 - c.a), b: c.b * c.a + base.b * (1 - c.a) }
    return base
  }
  const seen = new Set()
  slide.querySelectorAll('.frame p, .frame li, .frame td, .frame th, .frame h2, .frame h3, .frame span, .frame a, .frame code, .frame text, .frame tspan').forEach((el) => {
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
    if (!own) return
    const cs = getComputedStyle(el)
    if (cs.visibility === 'hidden' || cs.display === 'none') return
    let op = 1; for (let n = el; n && n !== slide; n = n.parentElement) op *= Number(getComputedStyle(n).opacity)
    if (op < 0.9) return // passos esmaecidos de propósito (ex.: linhas fora do destaque do código)
    const fg = rgb(el instanceof SVGElement ? cs.fill : cs.color); if (!fg) return
    const bg = bgOf(el)
    const a = lum(fg.a < 1 ? { r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a) } : fg), b = lum(bg)
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
    const size = parseFloat(cs.fontSize), bold = Number(cs.fontWeight) >= 600
    const need = size >= 24 || (bold && size >= 18.66) ? 3 : 4.5
    const key = `${cs.color}|${cs.fill}|${Math.round(ratio * 10)}`
    if (ratio < need && !seen.has(key)) { seen.add(key); issues.push({ kind: 'contraste', text: el.textContent.trim().slice(0, 40), ratio: Math.round(ratio * 100) / 100, minimo: need }) }
  })
  // diagramas e gráficos: texto que sai da caixa, cruza a borda de uma caixa ou sobrepõe outro texto
  slide.querySelectorAll('svg').forEach((svg) => {
    const vis = (e) => { for (let n = e; n && n !== svg; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden' || Number(c.opacity) === 0) return false } return true }
    const boxes = [...svg.querySelectorAll('rect.box')].filter(vis).map((r) => r.getBoundingClientRect())
    const texts = [...svg.querySelectorAll('text')].filter((t) => t.textContent.trim() && vis(t)).map((t) => ({ t: t.textContent.trim().slice(0, 50), r: t.getBoundingClientRect() }))
    const tol = 1.5 * scale
    for (const { t, r } of texts) {
      const cx = r.left + 4 * scale, cy = (r.top + r.bottom) / 2
      const home = boxes.filter((b) => cx >= b.left && cx <= b.right && cy >= b.top && cy <= b.bottom)
        .sort((a, b) => a.width * a.height - b.width * b.height)[0]
      if (home && (r.right > home.right - 4 * scale + tol || r.left < home.left - tol)) {
        issues.push({ kind: 'texto-sai-da-caixa', text: t, dx: Math.round((r.right - home.right) / scale) })
      } else if (!home) {
        const hit = boxes.find((b) => r.left < b.right - tol && r.right > b.left + tol && r.top < b.bottom - tol && r.bottom > b.top + tol)
        if (hit) issues.push({ kind: 'texto-cruza-caixa', text: t })
      }
    }
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i].r, b = texts[j].r
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
      if (w > 3 * scale && h > Math.min(a.height, b.height) * 0.35) issues.push({ kind: 'textos-sobrepostos', a: texts[i].t, b: texts[j].t })
    }
  })
  // conteúdo do frame abaixo da margem inferior segura (sem rodapé)
  if (frame) {
    const fr = frame.getBoundingClientRect()
    let maxBottom = 0
    frame.querySelectorAll('*').forEach((el) => {
      const cs = getComputedStyle(el)
      if (cs.visibility === 'hidden' || cs.display === 'none') return
      const r = el.getBoundingClientRect(); if (r.height) maxBottom = Math.max(maxBottom, r.bottom)
    })
    const free = Math.round((sr.bottom - maxBottom) / scale)
    if (free < 24) issues.push({ kind: 'margem-inferior', livre_px: free })
  }
  const idx = deck.getIndices()
  return { h: idx.h, v: idx.v, id: slide.id || slide.parentElement.id || '', title: (slide.querySelector('h1,h2')?.textContent || '').trim().slice(0, 90),
    issues, minFont: Number.isFinite(minFont) ? Math.round(minFont * 10) / 10 : null,
    fragments: slide.querySelectorAll('.fragment').length, notes: !!slide.querySelector('aside.notes')?.textContent.trim() }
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
