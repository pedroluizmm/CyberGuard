// CyberGuard · apresentação de engenharia com animações (Reveal.js 5.2.1, offline, sem CDN)
//
// O Reveal cuida da navegação; cada slide tem uma cena (src/v2/scenes) que desenha o estado
// final em SVG e uma sequência animada (Web Animations API) que começa sozinha ao entrar no slide:
//   slidechanged       -> cancela a cena anterior e arma a nova (estado inicial aplicado, pausada)
//   slidetransitionend -> inicia a sequência (ou após 650 ms, se o evento não vier)
//   tecla R            -> repete a sequência do slide atual
// PDF (?print-pdf), visão geral e movimento reduzido mostram só o estado final.
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/600.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import 'reveal.js/dist/reveal.css'
import '../styles/tokens.css'
import './deck.css'

import Reveal from 'reveal.js'
import Notes from 'reveal.js/plugin/notes/notes.esm.js'

import { bindFacts } from '../js/facts.js'
import { Timeline } from './motion.js'
import { SCENES } from './scenes/index.js'

const params = new URLSearchParams(location.search)
const printing = params.has('print-pdf')
const reduced = params.get('motion') === 'reduced' || matchMedia('(prefers-reduced-motion: reduce)').matches
if (reduced) document.documentElement.classList.add('reduced-motion')

/* ---------- construção das cenas (estado final estático) ---------- */
const failedCharts = []
for (const section of document.querySelectorAll('.reveal .slides > section')) {
  const scene = SCENES[section.id]
  if (!scene?.build) continue
  try { scene.build(section) } catch (e) { failedCharts.push(`${section.id}: ${e.message}`); console.error(e) }
}
const missingFacts = bindFacts()

/* ---------- links da demonstração (base configurável: ?dash=http://host:porta/) ---------- */
const base = params.get('dash') || 'http://localhost:5173/'
document.querySelectorAll('[data-dash]').forEach((a) => {
  const url = new URL(base); url.hash = a.dataset.dash
  a.href = url.toString(); a.target = '_blank'; a.rel = 'noopener'
})
document.querySelectorAll('.dash-host').forEach((e) => { e.textContent = new URL(base).host })

/* ---------- ciclo de vida das animações ---------- */
let tl = null
let startTimer = 0
const motion = { id: null, state: 'idle', duration: 0, plays: 0, startedAt: null, anims: 0, particles: 0 }
window.__motion = motion

function stop() {
  clearTimeout(startTimer)
  if (tl) tl.cancel()
  tl = null
  motion.state = 'idle'
}

function arm(slide, delay = 650) {
  stop()
  if (!slide || printing || reduced || deck.isOverview()) return
  const scene = SCENES[slide.id]
  if (!scene?.play) return
  tl = new Timeline(slide)
  try { scene.play(tl, slide) } catch (e) { console.error(e); tl.cancel(); tl = null; return }
  Object.assign(motion, { id: slide.id, state: 'armed', duration: Math.round(tl.end), startedAt: null,
    anims: tl.anims.length, particles: tl.fx.length })
  startTimer = setTimeout(start, delay)
}

function start() {
  if (!tl || tl.running) return
  clearTimeout(startTimer)
  tl.start()
  motion.plays += 1
  Object.assign(motion, { state: 'running', startedAt: performance.now() })
  const mine = tl
  // ao terminar, assenta: cancela as animações (o DOM estático é idêntico ao último quadro) para o texto
  // voltar à rasterização normal, sem camadas de composição, e o final ficar igual ao do PDF
  setTimeout(() => { if (tl === mine) { mine.cancel(); motion.state = 'done' } }, tl.end + 80)
}

function replay() {
  arm(deck.getCurrentSlide(), 120)
  const hint = document.querySelector('.replay-hint')
  if (hint) { hint.classList.add('on'); setTimeout(() => hint.classList.remove('on'), 900) }
}

const deck = new Reveal({
  plugins: [Notes],
  width: 1920,
  height: 1080,
  margin: 0,
  minScale: 0.1,
  maxScale: 2,
  center: false,
  hash: true,
  respondToHashChanges: true,
  history: false,
  controls: true,
  controlsTutorial: false,
  controlsLayout: 'bottom-right',
  progress: true,
  slideNumber: false,
  keyboard: { 82: replay }, // R: repetir a animação do slide atual
  overview: true,
  touch: true,
  help: true,
  autoSlide: 0,
  fragments: true,
  transition: reduced ? 'none' : 'fade',
  transitionSpeed: 'fast',
  backgroundTransition: 'none',
  autoAnimate: false,
  pdfSeparateFragments: false,
  pdfMaxPagesPerSlide: 1,
  showNotes: printing && params.get('notes') === '1' ? 'separate-page' : false,
})

deck.on('slidechanged', (e) => arm(e.currentSlide))
deck.on('slidetransitionend', (e) => { if (tl && e.currentSlide === tl.slide) start() })
deck.on('overviewshown', stop)
deck.on('overviewhidden', () => arm(deck.getCurrentSlide(), 300))

deck.initialize().then(() => {
  const hint = document.createElement('div')
  hint.className = 'replay-hint'
  hint.textContent = 'R · repetir animação'
  document.body.appendChild(hint)
  window.__deck = { ready: true, missingFacts, failedCharts, reduced, printing, reveal: deck, replay, motion }
  arm(deck.getCurrentSlide(), 500)
})
