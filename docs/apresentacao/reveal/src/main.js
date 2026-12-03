// CyberGuard · apresentação final (Reveal.js 5.2.1, offline, sem CDN)
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/600.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import 'reveal.js/dist/reveal.css'
import './styles/tokens.css'
import './styles/deck.css'

import Reveal from 'reveal.js'
import Notes from 'reveal.js/plugin/notes/notes.esm.js'
import Highlight from 'reveal.js/plugin/highlight/highlight.esm.js'

import { bindFacts } from './js/facts.js'
import { renderCharts } from './js/charts.js'
import ensaio from './data/ensaio-final.json'

const params = new URLSearchParams(location.search)
const reduced = params.get('motion') === 'reduced' || matchMedia('(prefers-reduced-motion: reduce)').matches
if (reduced) document.documentElement.classList.add('reduced-motion')

/* ---------- capturas reais do dashboard (contingência) ---------- */
const shots = import.meta.glob('./assets/capturas/*.png', { eager: true, query: '?url', import: 'default' })
const shotUrl = (name) => Object.entries(shots).find(([path]) => path.endsWith(`/${name}.png`))?.[1]
function renderShots() {
  document.querySelectorAll('[data-shot]').forEach((el) => {
    const url = shotUrl(el.dataset.shot)
    // captura anterior real, usada só se a atual faltar, sempre com a legenda do que ela é
    const fb = !url && el.dataset.shotFallback ? shotUrl(el.dataset.shotFallback) : null
    if (url) {
      el.innerHTML = `<img class="shot" src="${url}" alt="${el.dataset.alt || 'Captura do dashboard CyberGuard'}">`
    } else if (fb) {
      el.innerHTML = `<img class="shot" src="${fb}" alt="${el.dataset.fallbackAlt || 'Captura anterior do dashboard CyberGuard'}">
        <p class="shot-cap"><span class="tag hist">captura anterior</span> ${el.dataset.fallbackCap || ''}</p>`
    } else {
      el.innerHTML = `<div class="shot-missing"><span class="tag warn">captura pendente</span>
        <p>Nenhuma captura real desta seção está no repositório. Com os serviços ativos, gere com
        <code>npm run capture</code> e reconstrua (<code>npm run build</code>).</p></div>`
    }
  })
}

/* ---------- ensaio final reduzido: só exibe números se houver medição registrada ---------- */
function renderEnsaio() {
  document.querySelectorAll('[data-ensaio]').forEach((el) => {
    const medido = ensaio.status === 'medido' && Array.isArray(ensaio.linhas) && ensaio.linhas.length
    if (el.dataset.ensaio === 'compacto') {
      // uma linha: status e, se houver medição registrada, a variação de cada operação
      el.innerHTML = medido
        ? `<span class="tag obs">medido</span> ` + ensaio.linhas.map((r) => `${r.operacao} ${(r.com_ms / r.sem_ms - 1) * 100 > 0 ? '+' : ''}${((r.com_ms / r.sem_ms - 1) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}%`).join(' · ')
        : `<span class="tag warn">não verificado</span> sem resultado registrado no repositório`
      return
    }
    if (!medido) {
      el.innerHTML = `<p><span class="tag warn">não verificado</span></p>
        <p class="small" style="margin-top:16px">${ensaio.motivo}</p>`
      return
    }
    let t = '<table class="data compact"><thead><tr><th>Operação</th><th class="n">Sem intenção</th><th class="n">Com intenção</th><th class="n">Variação</th></tr></thead><tbody>'
    for (const r of ensaio.linhas) {
      const v = (r.com_ms / r.sem_ms - 1) * 100
      t += `<tr><td>${r.operacao}</td><td class="n">${r.sem_ms.toLocaleString('pt-BR')} ms</td><td class="n">${r.com_ms.toLocaleString('pt-BR')} ms</td><td class="n">${v > 0 ? '+' : ''}${v.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}%</td></tr>`
    }
    el.innerHTML = t + `</tbody></table><p class="source-inline">${ensaio.fonte}</p>`
  })
}

/* ---------- links da demonstração (base configurável: ?dash=http://host:porta/) ---------- */
function wireDemoLinks() {
  const base = params.get('dash') || 'http://localhost:5173/'
  document.querySelectorAll('[data-dash]').forEach((a) => {
    const url = new URL(base)
    url.hash = a.dataset.dash
    a.href = url.toString()
    a.target = '_blank'
    a.rel = 'noopener'
    const u = a.querySelector('.u')
    if (u) u.textContent = url.toString()
  })
  document.querySelectorAll('.dash-base').forEach((el) => { el.textContent = new URL(base).toString() })
}

const missingFacts = bindFacts()
const failedCharts = renderCharts()
renderShots()
renderEnsaio()
wireDemoLinks()

const deck = new Reveal({
  plugins: [Notes, Highlight],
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
  showSlideNumber: 'all',
  keyboard: true,
  overview: true,
  touch: true,
  help: true,
  autoSlide: 0,
  transition: reduced ? 'none' : 'fade',
  transitionSpeed: 'default',
  backgroundTransition: reduced ? 'none' : 'fade',
  autoAnimate: !reduced,
  autoAnimateDuration: 0.8,
  autoAnimateEasing: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
  pdfSeparateFragments: false,
  pdfMaxPagesPerSlide: 1,
  showNotes: params.has('print-pdf') && params.get('notes') === '1' ? 'separate-page' : false,
  highlight: { highlightOnLoad: true },
})

deck.initialize().then(() => {
  window.__deck = { ready: true, missingFacts, failedCharts, reduced, reveal: deck }
})
