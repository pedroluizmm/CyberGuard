// Inspeção de layout do slide atual, executada dentro da página (page.evaluate).
// Compartilhada por audit.mjs (versão anterior) e audit_motion.mjs (versão animada).
export const inspect = () => {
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
    let bg = bgOf(el)
    // texto SVG sobre uma forma preenchida (nó, barra, selo): o fundo é a forma, não o slide
    if (el instanceof SVGElement) {
      const r = el.getBoundingClientRect(), svg = el.ownerSVGElement
      const under = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)
        .find((n) => n !== el && !el.contains(n) && svg?.contains(n) && /^(rect|circle|path|polygon|ellipse)$/.test(n.tagName))
      const fc = under && rgb(getComputedStyle(under).fill)
      if (fc) {
        const k = Number(getComputedStyle(under).fillOpacity) * Number(getComputedStyle(under).opacity) * (fc.a ?? 1)
        bg = { r: fc.r * k + bg.r * (1 - k), g: fc.g * k + bg.g * (1 - k), b: fc.b * k + bg.b * (1 - k) }
      }
    }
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
    const boxes = [...svg.querySelectorAll('rect.box:not(.spot)')].filter(vis).map((r) => r.getBoundingClientRect())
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
