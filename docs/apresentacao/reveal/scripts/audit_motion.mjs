// Auditoria da apresentação animada (Playwright + Chrome instalado no sistema).
//
//   node scripts/audit_motion.mjs [--out <pasta>] [--url <url>] [--no-video] [--expect 15]
//
// Abre o build offline (offline/index.html) e verifica:
//   1. layout do estado final em 1920×1080 e 1366×768 (fora do quadro, texto cortado, sobreposição
//      de textos SVG, contraste, menor corpo), com ?motion=reduced, que mostra só o estado final;
//   2. para cada slide, que a animação começa sozinha ao entrar (sem clique), com capturas do estado
//      inicial, intermediário e final e a diferença de pixels entre eles;
//   3. que o estado final animado coincide com o estado final estático (o mesmo do PDF);
//   4. que sair cancela a sequência, voltar a reinicia, R repete, a visão geral para tudo,
//      não há avanço automático, movimento reduzido desliga as animações e o modo de impressão
//      gera exatamente uma página por slide;
//   5. vídeos curtos (.webm) de cada animação.
// Saída: <out>/auditoria-movimento.json, <out>/movimento/*.png, <out>/videos/*.webm e folhas de contato.
import { chromium } from 'playwright-core'
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { inspect } from './lib/inspect_layout.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const DECK = resolve(HERE, '..')
const args = process.argv.slice(2)
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d }
const OUT = resolve(opt('--out', resolve(DECK, 'auditoria')))
const URL = opt('--url', pathToFileURL(resolve(DECK, 'offline/index.html')).href)
const EXPECT = Number(opt('--expect', '15'))
const VIDEO = !args.includes('--no-video')
const CHROME = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
].find((p) => p && existsSync(p))
if (!CHROME) throw new Error('Chrome não encontrado; defina CHROME_PATH')
for (const d of ['capturas', 'movimento', 'videos']) mkdirSync(resolve(OUT, d), { recursive: true })

const report = { url: URL, chrome: CHROME, started: new Date().toISOString(), layout: {}, motion: [], functional: {}, videos: [] }
const fails = []
const fail = (msg) => { fails.push(msg); console.error('FALHA ' + msg) }

async function openDeck(ctx, query = '', hash = '') {
  const page = await ctx.newPage()
  const errors = []
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(URL + query + hash, { waitUntil: 'load' })
  await page.waitForFunction(() => window.__deck?.ready === true, null, { timeout: 30000 })
  await page.evaluate(() => document.fonts.ready)
  return { page, errors }
}

/* ---------- comparação de imagens dentro de uma página em branco (sem dependências) ---------- */
let diffPage
async function diff(a, b) {
  return diffPage.evaluate(async ([a, b]) => {
    const load = (s) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = 'data:image/png;base64,' + s })
    const [ia, ib] = await Promise.all([load(a), load(b)])
    const W = 480, H = 270
    const px = (img) => { const c = new OffscreenCanvas(W, H); const x = c.getContext('2d'); x.drawImage(img, 0, 0, W, H); return x.getImageData(0, 0, W, H).data }
    const da = px(ia), db = px(ib)
    let n = 0
    for (let i = 0; i < da.length; i += 4) {
      if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 48) n++
    }
    return Math.round((n / (W * H)) * 10000) / 100 // % de pixels diferentes
  }, [a.toString('base64'), b.toString('base64')])
}

/* ---------- 1. layout do estado final ---------- */
async function layout(browser, width, height) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 })
  const { page, errors } = await openDeck(ctx, '?motion=reduced')
  const meta = await page.evaluate(() => ({ missingFacts: window.__deck.missingFacts, failedCharts: window.__deck.failedCharts,
    reduced: window.__deck.reduced, slides: window.__deck.reveal.getTotalSlides(),
    horizontal: window.__deck.reveal.getHorizontalSlides().length,
    vertical: document.querySelectorAll('.slides > section > section').length,
    hidden: document.querySelectorAll('.slides section[data-visibility="hidden"]').length }))
  const finals = []
  const slides = []
  for (let h = 0; h < meta.horizontal; h++) {
    await page.evaluate((h) => window.__deck.reveal.slide(h, 0), h)
    await page.waitForTimeout(250)
    const info = await page.evaluate(inspect)
    const name = `final-${width}x${height}-${String(h + 1).padStart(2, '0')}.png`
    const buf = await page.screenshot({ path: resolve(OUT, 'capturas', name) })
    if (width === 1920) finals[h] = buf
    info.shot = `capturas/${name}`
    info.minFontScreen = info.minFont == null ? null : Math.round(info.minFont * (width / 1920) * 10) / 10
    slides.push(info)
  }
  await ctx.close()
  return { meta, consoleErrors: errors, slides, finals }
}

/* ---------- 2–3. animação de cada slide ---------- */
async function motionWalk(browser, finals) {
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  const { page, errors } = await openDeck(ctx)
  const total = await page.evaluate(() => window.__deck.reveal.getTotalSlides())
  const out = []
  const elapsed = () => page.evaluate(() => performance.now() - (window.__motion.startedAt ?? performance.now()))
  const waitElapsed = (ms) => page.waitForFunction((ms) => window.__motion.state !== 'armed' && window.__motion.startedAt != null
    && performance.now() - window.__motion.startedAt >= ms, ms, { timeout: 20000, polling: 16 })
  for (let h = 0; h < total; h++) {
    // entra pelo slide anterior (como na apresentação); o primeiro é recarregado
    if (h === 0) { await page.evaluate(() => window.__deck.reveal.slide(1, 0)); await page.waitForTimeout(200) }
    const before = await page.evaluate(() => window.__motion.plays)
    const t0 = Date.now()
    await page.evaluate((h) => window.__deck.reveal.slide(h, 0), h) // um único comando de navegação, sem cliques
    let started = true
    try {
      await page.waitForFunction((p) => window.__motion.plays > p && window.__motion.state === 'running', before, { timeout: 3000, polling: 16 })
    } catch { started = false }
    const latency = Date.now() - t0
    const m = await page.evaluate(() => ({ ...window.__motion }))
    const id = await page.evaluate(() => window.__deck.reveal.getCurrentSlide().id)
    const tag = String(h + 1).padStart(2, '0')
    const rec = { slide: h + 1, id, started, latencyMs: latency, duration: m.duration, anims: m.anims, particles: m.particles, shots: {} }
    if (!started) { fail(`slide ${h + 1} (${id}): a animação não começou sozinha`); out.push(rec); continue }
    if (m.duration < 2500 || m.duration > 6500) rec.durationWarning = `duração ${m.duration} ms fora de 3–6 s`
    await waitElapsed(120)
    const shot = async (k) => {
      const t = Math.round(await elapsed())
      const buf = await page.screenshot({ path: resolve(OUT, 'movimento', `${tag}-${k}.png`) })
      rec.shots[k] = { file: `movimento/${tag}-${k}.png`, atMs: t }
      return buf
    }
    const ini = await shot('inicial')
    await waitElapsed(m.duration * 0.45)
    const mid = await shot('intermediario')
    await page.waitForFunction(() => window.__motion.state === 'done', null, { timeout: 15000 })
    await page.waitForTimeout(300)
    const fin = await shot('final')
    rec.diff = { inicialVsFinal: await diff(ini, fin), intermediarioVsFinal: await diff(mid, fin), finalVsEstatico: await diff(fin, finals[h]) }
    rec.state = await page.evaluate(() => window.__motion.state)
    // sem avanço automático: o slide continua o mesmo depois do fim da animação
    rec.stayed = await page.evaluate((h) => window.__deck.reveal.getIndices().h === h, h)
    if (rec.diff.inicialVsFinal < 1) fail(`slide ${h + 1} (${id}): estado inicial ≈ final (${rec.diff.inicialVsFinal}%)`)
    if (rec.diff.intermediarioVsFinal < 0.2) rec.midWarning = 'estado intermediário quase igual ao final'
    if (rec.diff.finalVsEstatico > 1.5) fail(`slide ${h + 1} (${id}): final animado difere do estático (${rec.diff.finalVsEstatico}%)`)
    if (!rec.stayed) fail(`slide ${h + 1}: avançou sozinho`)
    out.push(rec)
  }
  await ctx.close()
  return { slides: out, consoleErrors: errors }
}

/* ---------- 4. ciclo de vida, teclas, visão geral, modo do apresentador, impressão ---------- */
async function functional(browser) {
  const f = {}
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  const { page, errors } = await openDeck(ctx)
  const done = () => page.waitForFunction(() => window.__motion.state === 'done', null, { timeout: 15000 })
  const running = (p) => page.waitForFunction((p) => window.__motion.plays > p && window.__motion.state === 'running', p, { timeout: 3000 })
  const plays = () => page.evaluate(() => window.__motion.plays)
  let p = 0

  // sair cancela; voltar reinicia
  await page.evaluate(() => window.__deck.reveal.slide(4, 0)) // arquitetura
  await done()
  await page.evaluate(() => window.__deck.reveal.slide(5, 0))
  await page.waitForTimeout(300) // no meio da sequência do slide 6
  f.leaveCancels = await page.evaluate(() => {
    const prev = document.getElementById('arquitetura')
    // só as animações da cena (WAAPI); a transição CSS de fade do Reveal não conta
    const live = document.getAnimations().filter((a) => !(a instanceof CSSTransition) && !(a instanceof CSSAnimation) && a.effect?.target && prev.contains(a.effect.target)).length
    return { animacoesRestantesNoSlideAnterior: live, particulasRestantes: prev.querySelectorAll('g.fx > *').length }
  })
  p = await plays()
  await page.evaluate(() => window.__deck.reveal.slide(4, 0))
  const back = await running(p).then(() => true).catch(() => false)
  f.returnRestarts = await page.evaluate(() => ({ id: window.__motion.id, state: window.__motion.state, plays: window.__motion.plays }))
  f.returnRestarts.ok = back && f.returnRestarts.id === 'arquitetura'
  if (f.leaveCancels.animacoesRestantesNoSlideAnterior || f.leaveCancels.particulasRestantes) fail('sair do slide não cancelou a sequência')
  if (!f.returnRestarts.ok) fail('voltar ao slide não reiniciou a sequência')
  await done()

  // tecla R repete
  p = await plays()
  await page.keyboard.press('r')
  f.replayKey = await running(p).then(() => true).catch(() => false)
  if (!f.replayKey) fail('tecla R não repetiu a animação')
  await done()

  // sem avanço automático: 9 s parado após o fim
  const h0 = await page.evaluate(() => window.__deck.reveal.getIndices().h)
  await page.waitForTimeout(9000)
  f.noAutoAdvance = { autoSlide: await page.evaluate(() => window.__deck.reveal.getConfig().autoSlide),
    sameSlideAfter9s: (await page.evaluate(() => window.__deck.reveal.getIndices().h)) === h0 }
  if (f.noAutoAdvance.autoSlide !== 0 || !f.noAutoAdvance.sameSlideAfter9s) fail('houve avanço automático')

  // teclado e visão geral
  await page.keyboard.press('Home')
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(300)
  f.keyboardRight = await page.evaluate(() => window.__deck.reveal.getIndices())
  await page.keyboard.press('Escape')
  await page.waitForTimeout(600)
  f.overview = await page.evaluate(() => ({ open: window.__deck.reveal.isOverview(), motion: window.__motion.state,
    runningAnimations: document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.target?.closest?.('.slides')).length }))
  await page.screenshot({ path: resolve(OUT, 'capturas', 'visao-geral.png') })
  p = await plays()
  await page.keyboard.press('Escape')
  f.overviewClosedRestarts = await running(p).then(() => true).catch(() => false)
  if (!f.overview.open || f.overview.motion !== 'idle' || f.overview.runningAnimations) fail('visão geral não parou as animações')

  // modo do apresentador (S)
  const [popup] = await Promise.all([page.waitForEvent('popup', { timeout: 10000 }).catch(() => null), page.keyboard.press('s')])
  if (popup) {
    await popup.waitForLoadState('load')
    await popup.waitForTimeout(2500)
    f.speakerView = await popup.evaluate(() => ({
      notes: (document.querySelector('.speaker-controls-notes .value')?.textContent || '').trim().slice(0, 100),
      hasCurrent: !!document.querySelector('#current-slide iframe'), hasUpcoming: !!document.querySelector('#upcoming-slide iframe'),
      timer: !!document.querySelector('.speaker-controls-time'),
    }))
    await popup.setViewportSize({ width: 1600, height: 900 })
    await popup.screenshot({ path: resolve(OUT, 'capturas', 'modo-apresentador.png') })
    await popup.close()
  } else { f.speakerView = null; fail('modo do apresentador não abriu') }
  f.consoleErrors = errors
  await ctx.close()

  // movimento reduzido (preferência do sistema)
  const rctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1366, height: 768 } })
  const { page: r } = await openDeck(rctx)
  await r.evaluate(() => window.__deck.reveal.slide(4, 0))
  await r.waitForTimeout(1200)
  f.reducedMotion = await r.evaluate(() => ({ flag: window.__deck.reduced, transition: window.__deck.reveal.getConfig().transition,
    motion: window.__motion.state, plays: window.__motion.plays, animations: document.getAnimations().filter((a) => a.effect?.target?.closest?.('.slides')).length }))
  if (!f.reducedMotion.flag || f.reducedMotion.plays || f.reducedMotion.animations) fail('movimento reduzido ainda anima')
  await rctx.close()

  // modo de impressão: uma página por slide, sem animação
  const pctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
  const { page: pp } = await openDeck(pctx, '?print-pdf')
  await pp.waitForFunction(() => document.querySelectorAll('.pdf-page').length > 0, null, { timeout: 30000 })
  await pp.waitForTimeout(800)
  f.print = await pp.evaluate(() => ({ pages: document.querySelectorAll('.pdf-page').length, motion: window.__motion.state, plays: window.__motion.plays }))
  if (f.print.pages !== EXPECT || f.print.plays) fail(`modo de impressão: ${f.print.pages} páginas, ${f.print.plays} animações`)
  await pctx.close()
  return f
}

/* ---------- 5. vídeos (screencast CDP + ffmpeg; sem depender da revisão de ffmpeg do Playwright) ---------- */
function findFfmpeg() {
  if (process.env.FFMPEG_PATH && existsSync(process.env.FFMPEG_PATH)) return process.env.FFMPEG_PATH
  const base = resolve(process.env.LOCALAPPDATA || resolve(homedir(), '.cache'), 'ms-playwright')
  if (existsSync(base)) {
    for (const d of readdirSync(base).filter((d) => d.startsWith('ffmpeg-')).sort().reverse()) {
      for (const exe of ['ffmpeg-win64.exe', 'ffmpeg-linux', 'ffmpeg-mac']) if (existsSync(resolve(base, d, exe))) return resolve(base, d, exe)
    }
  }
  const which = spawnSync(process.platform === 'win32' ? 'where' : 'which', ['ffmpeg'], { encoding: 'utf8' })
  return which.status === 0 ? which.stdout.split(/\r?\n/)[0].trim() : null
}

async function encode(ffmpeg, frames, file, fps = 25) {
  // frames: [{ buf, t (s) }] com tempos irregulares; repete quadros para ritmo constante
  const p = spawn(ffmpeg, ['-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', 'pipe:0',
    '-an', '-c:v', 'vp8', '-b:v', '3M', '-deadline', 'good', '-y', file], { stdio: ['pipe', 'ignore', 'pipe'] })
  let err = ''
  p.stderr.on('data', (d) => { err += d })
  const closed = new Promise((ok) => p.on('close', ok))
  const t0 = frames[0].t, tEnd = frames.at(-1).t + 0.5
  let i = 0
  for (let t = t0; t <= tEnd; t += 1 / fps) {
    while (i + 1 < frames.length && frames[i + 1].t <= t) i++
    if (!p.stdin.write(frames[i].buf)) await new Promise((ok) => p.stdin.once('drain', ok))
  }
  p.stdin.end()
  const code = await closed
  if (code !== 0) throw new Error(`ffmpeg saiu com ${code}: ${err.slice(0, 200)}`)
}

async function videos(browser, total) {
  const ffmpeg = findFfmpeg()
  if (!ffmpeg) return [{ erro: 'ffmpeg não encontrado (defina FFMPEG_PATH)' }]
  const list = []
  for (let h = 0; h < total; h++) {
    const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
    try {
      const { page } = await openDeck(ctx, '', `#/${h === 0 ? 1 : h - 1}`)
      await page.waitForTimeout(300)
      const id = await page.evaluate((h) => window.__deck.reveal.getSlides()[h].id, h)
      const cdp = await ctx.newCDPSession(page)
      const frames = []
      cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
        frames.push({ buf: Buffer.from(data, 'base64'), t: metadata.timestamp })
        cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {})
      })
      await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 })
      await page.waitForTimeout(400) // meio segundo do slide anterior, para mostrar a entrada
      const before = await page.evaluate(() => window.__motion.plays)
      await page.evaluate((h) => window.__deck.reveal.slide(h, 0), h)
      await page.waitForFunction((p) => window.__motion.plays > p && window.__motion.state === 'done', before, { timeout: 15000 })
      await page.waitForTimeout(1000)
      await cdp.send('Page.stopScreencast')
      if (frames.length < 10) throw new Error(`poucos quadros (${frames.length})`)
      const name = `${String(h + 1).padStart(2, '0')}-${id}.webm`
      await encode(ffmpeg, frames, resolve(OUT, 'videos', name))
      list.push(`videos/${name}`)
    } catch (e) {
      list.push({ slide: h + 1, erro: String(e).split('\n')[0] })
    } finally {
      await ctx.close().catch(() => {})
    }
  }
  return list
}

/* ---------- folhas de contato (inicial | intermediário | final) ---------- */
async function sheets(browser, rows) {
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 100 } })
  const page = await ctx.newPage()
  for (let k = 0; k < rows.length; k += 5) {
    const part = rows.slice(k, k + 5)
    const src = (f) => pathToFileURL(resolve(OUT, f)).href
    const html = `<html><body style="margin:0;background:#0b1116;font:20px sans-serif;color:#cfd8dc">${part.map((r) =>
      `<div style="display:flex;gap:8px;padding:6px 8px;align-items:center"><div style="width:150px">${r.slide}<br>${r.id}</div>${
        ['inicial', 'intermediario', 'final'].map((s) => r.shots[s] ? `<figure style="margin:0"><img src="${src(r.shots[s].file)}" width="600"><figcaption>${s} · ${r.shots[s].atMs} ms</figcaption></figure>` : '').join('')}</div>`).join('')}</body></html>`
    const file = resolve(OUT, `_folha.html`)
    writeFileSync(file, html)
    await page.goto(pathToFileURL(file).href, { waitUntil: 'load' })
    await page.screenshot({ path: resolve(OUT, `folha-movimento-${k / 5 + 1}.png`), fullPage: true })
    rmSync(file)
  }
  await ctx.close()
}

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] })
try {
  diffPage = await (await browser.newContext()).newPage()
  let finals1920 = []
  for (const [w, h] of [[1920, 1080], [1366, 768]]) {
    const r = await layout(browser, w, h)
    if (w === 1920) finals1920 = r.finals
    delete r.finals
    report.layout[`${w}x${h}`] = r
    if (EXPECT && (r.meta.horizontal !== EXPECT || r.meta.vertical || r.meta.hidden)) fail(`${w}x${h}: ${r.meta.horizontal} slides, ${r.meta.vertical} verticais, ${r.meta.hidden} ocultos`)
    if (r.meta.missingFacts.length || r.meta.failedCharts.length) fail(`${w}x${h}: fatos ausentes ${r.meta.missingFacts.length}, cenas com falha ${r.meta.failedCharts.length}`)
  }
  const mw = await motionWalk(browser, finals1920)
  report.motion = mw.slides
  report.motionConsoleErrors = mw.consoleErrors
  report.functional = await functional(browser)
  await sheets(browser, report.motion)
  if (VIDEO) report.videos = await videos(browser, report.motion.length)
} finally {
  await browser.close()
}
report.finished = new Date().toISOString()
report.failures = fails
writeFileSync(resolve(OUT, 'auditoria-movimento.json'), JSON.stringify(report, null, 1))

/* ---------- resumo ---------- */
for (const [vp, r] of Object.entries(report.layout)) {
  const bad = r.slides.filter((s) => s.issues.length)
  const minF = Math.min(...r.slides.map((s) => s.minFont ?? 99))
  const minS = Math.min(...r.slides.map((s) => s.minFontScreen ?? 99))
  console.log(`${vp}: ${r.meta.horizontal} slides (${r.meta.vertical} verticais, ${r.meta.hidden} ocultos) · erros de console ${r.consoleErrors.length} · slides com alertas ${bad.length} · menor corpo ${minF}px no quadro (${minS}px na tela)`)
  for (const s of bad) console.log(`  [${s.h + 1}] ${s.id} → ${JSON.stringify(s.issues.slice(0, 4))}`)
}
console.log('slide  início   duração  anims  partículas  Δini→fim  Δmeio→fim  Δfim/estático')
for (const m of report.motion) {
  console.log(`${String(m.slide).padStart(2)} ${m.id.padEnd(13)} ${String(m.latencyMs).padStart(5)} ms ${String(m.duration).padStart(6)} ms ${String(m.anims).padStart(5)} ${String(m.particles).padStart(6)} ${String(m.diff?.inicialVsFinal ?? '-').padStart(9)}% ${String(m.diff?.intermediarioVsFinal ?? '-').padStart(8)}% ${String(m.diff?.finalVsEstatico ?? '-').padStart(9)}%${m.durationWarning ? '  ⚠ ' + m.durationWarning : ''}${m.midWarning ? '  ⚠ ' + m.midWarning : ''}`)
}
console.log('funcional:', JSON.stringify(report.functional))
console.log('vídeos:', report.videos.length ? report.videos.map((v) => (typeof v === 'string' ? v.split('/')[1] : JSON.stringify(v))).join(', ') : '(desligados)')
console.log(fails.length ? `${fails.length} falha(s)` : 'sem falhas')
if (fails.length) process.exitCode = 1
