// Construção de SVG dos slides. Coordenadas em px do quadro de 1920 × 1080:
// o <svg> tem width/height iguais ao viewBox, então 30 unidades = 30 px na tela cheia.
const NS = 'http://www.w3.org/2000/svg'

export function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag)
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue
    if (k === 'text') e.textContent = v
    else e.setAttribute(k, v)
  }
  if (parent) parent.appendChild(e)
  return e
}

/** palco SVG posicionado no slide */
export function stage(section, { x = 100, y = 190, w = 1720, h = 840, id } = {}) {
  const host = section.querySelector('.frame') || section
  const s = el('svg', { class: 'stage', width: w, height: h, viewBox: `0 0 ${w} ${h}`, id, role: 'img' })
  s.style.left = `${x}px`; s.style.top = `${y}px`
  host.appendChild(s)
  return s
}

export const g = (parent, attrs = {}) => el('g', attrs, parent)

/** texto; aceita várias linhas separadas por \n (dy = 1,25 × corpo) */
export function text(parent, x, y, str, cls = 't-s c-ink2', attrs = {}) {
  const lines = String(str).split('\n')
  const t = el('text', { x, y, class: cls, ...attrs }, parent)
  if (lines.length === 1) { t.textContent = str; return t }
  const lh = attrs.lh || 1.25
  lines.forEach((ln, i) => el('tspan', { x, dy: i ? `${lh}em` : 0, text: ln }, t))
  return t
}

export const rect = (parent, x, y, w, h, cls = 'box', attrs = {}) => el('rect', { x, y, width: w, height: h, class: cls, ...attrs }, parent)
export const circle = (parent, cx, cy, r, cls = '', attrs = {}) => el('circle', { cx, cy, r, class: cls, ...attrs }, parent)
export const line = (parent, x1, y1, x2, y2, cls = 'ln', attrs = {}) => el('line', { x1, y1, x2, y2, class: cls, ...attrs }, parent)
export const path = (parent, d, cls = 'ln', attrs = {}) => el('path', { d, class: cls, ...attrs }, parent)

/** losango (glifo do Cassandra) centrado em (cx, cy) */
// polígono sem atributo transform: as animações de escala (transform-box: fill-box) não o deslocam
export const diamond = (parent, cx, cy, s, cls = 'c-cs', attrs = {}) => {
  const h = +(s / Math.SQRT2).toFixed(2)
  return el('polygon', { points: `${cx},${cy - h} ${cx + h},${cy} ${cx},${cy + h} ${cx - h},${cy}`, class: cls, ...attrs }, parent)
}

/** curva suave horizontal entre dois pontos */
export const curveH = (x1, y1, x2, y2, k = 0.5) => {
  const dx = (x2 - x1) * k
  return `M${x1} ${y1} C${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`
}
export const curveV = (x1, y1, x2, y2, k = 0.5) => {
  const dy = (y2 - y1) * k
  return `M${x1} ${y1} C${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2}`
}

/** gerador pseudoaleatório determinístico (mesmo desenho a cada build) */
export function rng(seed = 7) {
  let s = seed >>> 0
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }
}

/** escala logarítmica */
export const logScale = (d0, d1, r0, r1) => (v) => r0 + ((Math.log10(v) - Math.log10(d0)) / (Math.log10(d1) - Math.log10(d0))) * (r1 - r0)
export const linScale = (d0, d1, r0, r1) => (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0)
