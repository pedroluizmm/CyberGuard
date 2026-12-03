// Motor de animação dos slides (Web Animations API + requestAnimationFrame).
//
// Princípio: o DOM estático de cada slide JÁ É o estado final. Cada animação usa fill:'both',
// então, enquanto espera o seu atraso, mostra o estado inicial e, ao terminar, segura um estado
// idêntico ao estático. Cancelar tudo devolve o slide ao estado final completo, que é o que o PDF,
// a visão geral e o modo de movimento reduzido mostram. Ao fim da sequência, main.js cancela tudo
// (assentamento): o resultado visual é o mesmo, mas o texto volta à rasterização normal.
//
// Os elementos temporários (partículas, pulsos) ficam numa camada .fx e são removidos ao cancelar.

export const EASE = 'cubic-bezier(.22,.61,.36,1)'
export const EASE_IO = 'cubic-bezier(.65,0,.35,1)'
const NS = 'http://www.w3.org/2000/svg'
const clamp = (v) => Math.max(0, Math.min(1, v))
const list = (t) => (t == null ? [] : t instanceof Element ? [t] : [...t].filter(Boolean))
const easeOut = (t) => 1 - (1 - t) ** 3

/** ponto de um caminho no sistema de coordenadas do <svg> raiz */
function rootPoint(path, len) {
  const p = path.getPointAtLength(len)
  const svg = path.ownerSVGElement
  const m = path.getCTM(), r = svg.getCTM()
  if (!m || !r) return p
  return new DOMPoint(p.x, p.y).matrixTransform(m).matrixTransform(r.inverse())
}

export class Timeline {
  constructor(slide) {
    this.slide = slide
    this.anims = []
    this.counters = []
    this.fx = []
    this.end = 0
    this.running = false
    this.raf = 0
    this.styled = new Set()
  }

  /** origem das transformações na própria caixa do elemento (desfeito em cancel) */
  _origin(t, origin) {
    for (const e of list(t)) { e.style.transformBox = 'fill-box'; e.style.transformOrigin = origin; this.styled.add(e) }
  }

  _track(at, dur) { this.end = Math.max(this.end, at + dur) }

  /** keyframes WAAPI em um ou mais elementos; começa pausado (estado inicial aplicado) */
  add(target, keyframes, { at = 0, dur = 600, ease = EASE, fill = 'both', iterations = 1, direction } = {}) {
    for (const e of list(target)) {
      const a = e.animate(keyframes, { delay: at, duration: dur, easing: ease, fill, iterations, direction })
      a.pause()
      this.anims.push(a)
    }
    this._track(at, dur * (Number.isFinite(iterations) ? iterations : 1))
    return this
  }

  /** aplica a mesma animação em lista, com escalonamento */
  stagger(targets, fn, { at = 0, step = 80 } = {}) {
    list(targets).forEach((e, i) => fn(e, at + i * step, i))
    return this
  }

  fadeIn(t, at = 0, dur = 500) { return this.add(t, [{ opacity: 0 }, { opacity: 1 }], { at, dur }) }
  fadeUp(t, at = 0, dur = 600, dy = 28) {
    return this.add(t, [{ opacity: 0, translate: `0 ${dy}px` }, { opacity: 1, translate: '0 0' }], { at, dur })
  }
  slideIn(t, at = 0, dur = 700, dx = -60) {
    return this.add(t, [{ opacity: 0, translate: `${dx}px 0` }, { opacity: 1, translate: '0 0' }], { at, dur })
  }
  pop(t, at = 0, dur = 520, from = 0.3) {
    this._origin(t, 'center')
    return this.add(t, [{ opacity: 0, scale: from }, { opacity: 1, scale: 1, offset: 0.7 }, { opacity: 1, scale: 1 }],
      { at, dur, ease: 'cubic-bezier(.34,1.56,.64,1)' })
  }
  /** cresce na horizontal a partir da borda indicada (left | right | center) */
  growX(t, at = 0, dur = 700, origin = 'left', ease = EASE) {
    this._origin(t, `${origin} center`)
    return this.add(t, [{ scale: '0 1' }, { scale: '1 1' }], { at, dur, ease })
  }
  growY(t, at = 0, dur = 700, origin = 'bottom', ease = EASE) {
    this._origin(t, `center ${origin}`)
    return this.add(t, [{ scale: '1 0' }, { scale: '1 1' }], { at, dur, ease })
  }
  /** traço desenhado do início ao fim (linhas contínuas) */
  draw(t, at = 0, dur = 800, ease = EASE_IO) {
    for (const e of list(t)) {
      const L = Math.ceil(e.getTotalLength?.() || 0) + 2
      if (!L) continue
      this.add(e, [{ strokeDasharray: `${L} ${L}`, strokeDashoffset: L }, { strokeDasharray: `${L} ${L}`, strokeDashoffset: 0 }],
        { at, dur, ease })
    }
    this._track(at, dur)
    return this
  }
  /** pulso de destaque que volta ao normal */
  pulse(t, at = 0, dur = 700, k = 1.25) {
    this._origin(t, 'center')
    return this.add(t, [{ scale: 1 }, { scale: k, offset: 0.35 }, { scale: 1 }], { at, dur, ease: EASE_IO, fill: 'none' })
  }
  /** cor de preenchimento ou traço passando por um estado intermediário */
  tint(t, prop, from, to, at = 0, dur = 400) { return this.add(t, [{ [prop]: from }, { [prop]: to }], { at, dur }) }

  /** contador numérico: o texto final do DOM é restaurado ao fim e ao cancelar */
  count(el, to, { at = 0, dur = 1400, from = 0, fmt = (v) => Math.round(v).toLocaleString('pt-BR'), ease = easeOut } = {}) {
    if (!el) return this
    const final = el.textContent
    const drv = el.animate([{ '--drv': '0' }, { '--drv': '1' }], { delay: at, duration: dur, fill: 'both' })
    drv.pause()
    this.anims.push(drv)
    this.counters.push({ el, drv, at, dur, from, to, fmt, ease, final })
    el.textContent = fmt(from)
    this._track(at, dur)
    return this
  }

  /** camada de efeitos temporários do <svg> */
  layer(svg) {
    let g = svg.querySelector(':scope > g.fx')
    if (!g) { g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'fx'); svg.appendChild(g) }
    return g
  }

  /** cria um elemento temporário (removido ao cancelar) */
  spawn(svg, tag, attrs = {}) {
    const e = document.createElementNS(NS, tag)
    for (const [k, v] of Object.entries(attrs)) if (k === 'text') e.textContent = v; else e.setAttribute(k, v)
    this.layer(svg).appendChild(e)
    this.fx.push(e)
    return e
  }

  /**
   * partícula que percorre um caminho SVG. O elemento é temporário: nasce invisível,
   * percorre o caminho e some (ou permanece, com hold:true, até o cancelamento).
   */
  travel(path, { at = 0, dur = 900, r = 8, cls = 'p-sig', reverse = false, hold = false, ease = EASE_IO, shape = 'circle', size = 16, label } = {}) {
    if (!path) return null
    const svg = path.ownerSVGElement
    const L = path.getTotalLength()
    const n = Math.max(14, Math.min(80, Math.round(L / 22)))
    const kf = []
    for (let i = 0; i <= n; i++) {
      const p = rootPoint(path, L * (reverse ? 1 - i / n : i / n))
      kf.push({ translate: `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`, offset: i / n })
    }
    let e
    if (shape === 'diamond') e = this.spawn(svg, 'rect', { x: -size / 2, y: -size / 2, width: size, height: size, class: cls, transform: 'rotate(45)' })
    else if (shape === 'pill') {
      e = this.spawn(svg, 'g', { class: 'pill' })
      const w = label ? label.length * 17 + 30 : size * 3
      const rr = document.createElementNS(NS, 'rect')
      for (const [k, v] of Object.entries({ x: -w / 2, y: -20, width: w, height: 40, rx: 20, class: cls })) rr.setAttribute(k, v)
      e.appendChild(rr)
      if (label) {
        const tx = document.createElementNS(NS, 'text')
        for (const [k, v] of Object.entries({ x: 0, y: 10, 'text-anchor': 'middle', class: 'pill-t' })) tx.setAttribute(k, v)
        tx.textContent = label
        e.appendChild(tx)
      }
    } else e = this.spawn(svg, 'circle', { r, class: cls })
    this.add(e, kf, { at, dur, ease })
    const fade = hold
      ? [{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1 }]
      : [{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }]
    this.add(e, fade, { at, dur, ease: 'linear' })
    return e
  }

  /** pulso temporário (anel que expande e some) em um ponto */
  ring(svg, x, y, { at = 0, dur = 800, r = 40, cls = 'ring-sig' } = {}) {
    const c = this.spawn(svg, 'circle', { cx: x, cy: y, r, class: cls })
    c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center'
    this.add(c, [{ scale: 0.3, opacity: 0 }, { scale: 0.4, opacity: 0.9, offset: 0.06 }, { scale: 1.6, opacity: 0 }], { at, dur, ease: EASE })
    return c
  }

  /** inicia todas as animações juntas; `offset` atrasa o conjunto (ms) */
  start() {
    if (this.running) return
    this.running = true
    this.t0 = performance.now()
    for (const a of this.anims) a.play()
    const tick = () => {
      if (!this.running) return
      let pending = false
      for (const c of this.counters) {
        const t = c.drv.currentTime ?? 0
        const p = clamp((t - c.at) / c.dur)
        if (p >= 1) c.el.textContent = c.final
        else { pending = true; c.el.textContent = c.fmt(c.from + (c.to - c.from) * c.ease(p)) }
      }
      if (pending) this.raf = requestAnimationFrame(tick)
    }
    this.raf = requestAnimationFrame(tick)
  }

  /** estado da sequência (para a auditoria) */
  progress() {
    if (!this.running) return 0
    return clamp((performance.now() - this.t0) / (this.end || 1))
  }

  /** cancela tudo: o slide volta ao estado final estático */
  cancel() {
    this.running = false
    cancelAnimationFrame(this.raf)
    for (const a of this.anims) a.cancel()
    for (const c of this.counters) c.el.textContent = c.final
    for (const e of this.fx) e.remove()
    for (const e of this.styled) { e.style.removeProperty('transform-box'); e.style.removeProperty('transform-origin') }
    this.anims = []; this.counters = []; this.fx = []; this.styled.clear()
  }
}
