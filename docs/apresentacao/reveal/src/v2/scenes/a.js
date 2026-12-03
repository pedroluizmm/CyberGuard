// Cenas 01–05: capa, Cassandra, comparação dos paradigmas, modelagem e arquitetura.
import { el, stage, g, text, rect, circle, line, path, diamond, curveH, rng } from '../svg.js'
import { F } from '../../js/facts.js'
import { int } from '../../js/format.js'

const $ = (sec, q) => sec.querySelector(q)
const $$ = (sec, q) => [...sec.querySelectorAll(q)]

/** caixa com título e subtítulo; devolve o grupo */
function box(parent, x, y, w, h, title, sub, { cls = 'box', tcls = 't-l c-ink', scls = 't-xs c-slate', ty = 52, sy = 92 } = {}) {
  const grp = g(parent, { class: 'blk' })
  rect(grp, x, y, w, h, cls, { rx: 10 })
  if (title) text(grp, x + 26, y + ty, title, tcls)
  if (sub) text(grp, x + 26, y + sy, sub, scls)
  return grp
}

/* ------------------------------------------------------------------ 01 · capa */
const capa = {
  build(sec) {
    const s = stage(sec, { x: 1000, y: 150, w: 820, h: 800 })
    const R = rng(11)
    const ticks = []
    for (let i = 0; i < 46; i++) {
      const x = 6 + R() * 168, y = 365 + R() * 140, h = 14 + R() * 36
      ticks.push(line(s, x, y - h / 2, x, y + h / 2, 'ln slate w3 round'))
    }
    const pgPath = path(s, curveH(190, 435, 388, 290, 0.55), 'ln pg w3')
    const csPath = path(s, curveH(190, 435, 388, 556, 0.55), 'ln cs w3')
    const hub = circle(s, 190, 435, 13, 'f-sig')
    const pgLab = g(s)
    circle(pgLab, 402, 106, 12, 'f-pg')
    text(pgLab, 426, 118, 'PostgreSQL', 't-l c-ink')
    text(pgLab, 426, 158, 'linhas + índices B-tree', 't-xs c-slate')
    const rows = []
    for (let i = 0; i < 8; i++) rows.push(rect(s, 390, 190 + i * 26, 410, 18, i === 0 ? 'f-pg' : 'f-pg-d', { rx: 3 }))
    const cells = []
    for (let c = 0; c < 7; c++) for (let k = 0; k < 6; k++) cells.push(rect(s, 390 + c * 60, 480 + k * 26, 48, 18, k % 2 ? 'f-cs' : 'f-cs-d', { rx: 3 }))
    const csLab = g(s)
    diamond(csLab, 404, 690, 20, 'f-cs')
    text(csLab, 426, 702, 'Cassandra', 't-l c-ink')
    text(csLab, 426, 742, 'partições + contadores', 't-xs c-slate')
    sec._r = { s, ticks, pgPath, csPath, hub, rows, cells, pgLab, csLab }
  },
  play(tl, sec) {
    const r = sec._r
    tl.fadeUp($(sec, 'h1.hero'), 0, 800, 40)
    tl.fadeUp($(sec, '.hero-sub'), 250, 700)
    tl.fadeUp($(sec, '.hero-lead'), 500, 700)
    tl.fadeUp($(sec, '.hero-meta'), 800, 700)
    tl.stagger(r.ticks, (e, at) => tl.slideIn(e, at, 650, -160), { at: 0, step: 28 })
    tl.pop(r.hub, 500)
    tl.draw([r.pgPath, r.csPath], 700, 650)
    tl.fadeIn([r.pgLab, r.csLab], 800, 600)
    for (let i = 0; i < 14; i++) {
      tl.travel(r.pgPath, { at: 950 + i * 170, dur: 650, cls: 'p-pg', r: 7 })
      tl.travel(r.csPath, { at: 1035 + i * 170, dur: 650, cls: 'p-cs', r: 7 })
    }
    tl.stagger(r.rows, (e, at) => tl.growX(e, at, 420), { at: 1250, step: 260 })
    const R = rng(3)
    r.cells.forEach((c) => tl.fadeIn(c, 1250 + R() * 2300, 260))
  },
}

/* ------------------------------------------------------------ 02 · Cassandra */
const cassandra = {
  build(sec) {
    const s = stage(sec, { x: 860, y: 170, w: 960, h: 860 })
    const cx = 500, cy = 430, R = 290, NR = 52
    const ang = (i) => ((-90 + i * 60) * Math.PI) / 180
    const pos = (i) => [cx + R * Math.cos(ang(i)), cy + R * Math.sin(ang(i))]
    const ringBase = circle(s, cx, cy, R, 'ln w3')
    // faixas de tokens: cada nó responde pelo arco que termina nele (sentido horário)
    const arcs = []
    for (let i = 0; i < 6; i++) {
      const a0 = ang(i - 1) + 0.21, a1 = ang(i) - 0.21
      const d = `M${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)} A${R} ${R} 0 0 1 ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)}`
      arcs.push(path(s, d, 'ln cs w10', { opacity: i % 2 ? 0.9 : 0.5 }))
    }
    // gossip entre nós (linhas tênues)
    const chords = [[0, 2], [1, 4], [3, 5], [2, 5], [0, 3]].map(([a, b]) => {
      const [x1, y1] = pos(a), [x2, y2] = pos(b)
      return path(s, `M${x1} ${y1} L${x2} ${y2}`, 'ln slate dash', { opacity: 0.55 })
    })
    const replicas = [2, 3, 4]
    // replicação: do coordenador (nó 1) às três réplicas
    const [ox, oy] = pos(0)
    const repl = replicas.map((i) => {
      const [x, y] = pos(i)
      const dx = x - ox, dy = y - oy, L = Math.hypot(dx, dy)
      return path(s, `M${ox + (dx / L) * NR} ${oy + (dy / L) * NR} L${x - (dx / L) * NR} ${y - (dy / L) * NR}`, 'ln sig w4')
    })
    const nodes = [], labels = []
    for (let i = 0; i < 6; i++) {
      const [x, y] = pos(i)
      const on = replicas.includes(i)
      nodes.push(circle(s, x, y, NR, `node${on ? ' on' : ''}${i === 0 ? ' coord' : ''}`))
      labels.push(text(s, x, y + 10, `nó ${i + 1}`, `t-xs ${on ? 'c-dark b' : 'c-ink'}`, { 'text-anchor': 'middle' }))
    }
    const card = g(s)
    rect(card, 0, 0, 430, 116, 'box sig', { rx: 10 })
    text(card, 24, 48, 'evento', 't-s c-ink b')
    text(card, 24, 92, '(device_id, event_date)', 't-mono c-sig')
    const hash = text(s, 0, 180, 'token = Murmur3(partition key)', 't-xs c-ink2')
    const toCoord = path(s, `M430 58 Q 470 66 ${ox - 37} ${oy - 37}`, 'ln sig w3')
    const coordLab = text(s, ox + 64, oy - 22, 'coordenador', 't-xs c-sig')
    const ta = (15 * Math.PI) / 180
    const tx = cx + R * Math.cos(ta), ty = cy + R * Math.sin(ta)
    const token = circle(s, tx, ty, 13, 'f-sig')
    const tokenLab = text(s, tx + 24, ty - 8, 'token', 't-xs c-sig')
    const [r2x, r2y] = pos(2), [r3x, r3y] = pos(3), [r4x, r4y] = pos(4)
    const repLabs = [
      text(s, r2x + 66, r2y + 10, 'réplica', 't-xs c-ink'),
      text(s, r3x, r3y + 92, 'réplica', 't-xs c-ink', { 'text-anchor': 'middle' }),
      text(s, r4x - 66, r4y + 10, 'réplica', 't-xs c-ink', { 'text-anchor': 'end' }),
    ]
    const caption = text(s, 0, 852, 'Arquitetura conceitual (RF = 3) · no experimento: 1 nó, RF = 1', 't-s c-slate')
    sec._r = { s, ringBase, arcs, chords, repl, nodes, labels, card, hash, toCoord, coordLab, token, tokenLab, repLabs, caption, replicas, tx, ty, ox, oy }
  },
  play(tl, sec) {
    const r = sec._r
    tl.fadeUp($(sec, '.textcol .lead'), 0, 600)
    tl.stagger($$(sec, '.facts li'), (e, at) => tl.slideIn(e, at, 600, -40), { at: 250, step: 160 })
    tl.stagger($$(sec, '.pc > div'), (e, at) => tl.fadeUp(e, at, 600), { at: 900, step: 220 })
    tl.draw(r.ringBase, 150, 900)
    r.nodes.forEach((n, i) => { tl.pop(n, 250 + i * 150); tl.fadeIn(r.labels[i], 350 + i * 150, 300) })
    r.arcs.forEach((a, i) => tl.draw(a, 1000 + i * 90, 450))
    tl.draw(r.chords, 1500, 600)
    r.chords.forEach((c, i) => { tl.travel(c, { at: 1650 + i * 90, dur: 650, cls: 'p-ink', r: 5 }); tl.travel(c, { at: 1800 + i * 90, dur: 650, cls: 'p-ink', r: 5, reverse: true }) })
    tl.slideIn(r.card, 2200, 600, -80)
    tl.fadeIn(r.hash, 2550, 450)
    tl.draw(r.toCoord, 2800, 500)
    tl.travel(r.toCoord, { at: 2800, dur: 600, cls: 'p-sig', r: 10 })
    tl.ring(r.s, r.ox, r.oy, { at: 3350, r: 60 })
    tl.fadeIn(r.coordLab, 3400, 400)
    tl.pop(r.token, 3600)
    tl.ring(r.s, r.tx, r.ty, { at: 3650, r: 30 })
    tl.fadeIn(r.tokenLab, 3700, 400)
    r.repl.forEach((p, k) => {
      tl.draw(p, 3950 + k * 140, 650)
      tl.travel(p, { at: 3950 + k * 140, dur: 650, cls: 'p-sig', r: 9 })
    })
    r.replicas.forEach((i, k) => {
      tl.tint(r.nodes[i], 'fill', '#1c2934', '#1aa8b9', 4550 + k * 140, 400)
      tl.tint(r.labels[i], 'fill', '#f1f5f9', '#101820', 4550 + k * 140, 400)
    })
    tl.fadeIn(r.repLabs, 4750, 500)
    tl.fadeUp(r.caption, 5100, 600)
  },
}

/* -------------------------------------------------- 03 · Cassandra × PostgreSQL */
const EVT = [['A', '09:12'], ['C', '09:15'], ['B', '09:20'], ['A', '09:31'], ['B', '09:40'], ['C', '09:44'], ['A', '09:52'], ['B', '09:58']]
const ROWS3 = [
  ['Modelagem', 'entidades normalizadas', 'uma tabela por consulta'],
  ['Consultas', 'SQL ad hoc, JOIN, agregação', 'pela chave de partição'],
  ['Escrita', 'WAL + B-tree, fsync no commit', 'commit log + memtable (LSM)'],
  ['Escala', 'vertical, um primário', 'horizontal, sem mestre'],
  ['Consistência', 'ACID', 'ajustável; LWT por partição'],
]
const comparacao = {
  build(sec) {
    const s = stage(sec, { x: 100, y: 180, w: 1720, h: 860 })
    text(s, 860, 36, 'mesmos 8 eventos', 't-xs c-slate', { 'text-anchor': 'middle' })
    const chips = EVT.map(([d, t], i) => {
      const c = g(s)
      rect(c, 760, 60 + i * 50, 200, 40, 'f-row2', { rx: 20 })
      text(c, 860, 90 + i * 50, `${d} ${t}`, 't-mono c-ink', { 'text-anchor': 'middle' })
      return c
    })
    // PostgreSQL: tabela em ordem de chegada + índice B-tree por dispositivo
    const pgHead = g(s)
    circle(pgHead, 12, 24, 12, 'f-pg')
    text(pgHead, 36, 36, 'PostgreSQL', 't-l c-ink')
    const table = g(s)
    rect(table, 270, 60, 410, 412, 'box pg', { rx: 8 })
    text(table, 292, 94, 'events', 't-mono c-ink')
    const rowY = (i) => 116 + i * 44
    const pgRows = EVT.map(([d, t], i) => {
      const rg = g(s)
      rect(rg, 286, rowY(i), 378, 36, d === 'B' ? 'f-sigd' : 'f-row', { rx: 4 })
      text(rg, 304, rowY(i) + 27, `${d} ${t}`, 't-mono c-ink2')
      return rg
    })
    const leaves = { A: [30, 350], B: [115, 350], C: [200, 350] }
    const tree = g(s)
    const edges = [path(tree, 'M115 150 L60 250', 'ln slate w3'), path(tree, 'M115 150 L170 250', 'ln slate w3'),
      path(tree, 'M60 250 L30 330', 'ln slate w3'), path(tree, 'M60 250 L115 330', 'ln slate w3'), path(tree, 'M170 250 L200 330', 'ln slate w3')]
    const tnodes = [circle(tree, 115, 150, 16, 'f-pg'), circle(tree, 60, 250, 14, 'f-pg'), circle(tree, 170, 250, 14, 'f-pg')]
    const leafEls = Object.entries(leaves).map(([k, [x, y]]) => {
      const lg = g(tree)
      rect(lg, x - 28, y - 20, 56, 40, k === 'B' ? 'box sig' : 'box pg', { rx: 6 })
      text(lg, x, y + 10, k, 't-mono c-ink', { 'text-anchor': 'middle' })
      return lg
    })
    const treeLab = text(s, 115, 420, 'índice B-tree', 't-xs c-slate', { 'text-anchor': 'middle' })
    const hl = [path(s, 'M115 150 L60 250', 'ln sig w6 round'), path(s, 'M60 250 L115 330', 'ln sig w6 round')]
    const ptrs = [], ptrB = []
    EVT.forEach(([d], i) => {
      const [lx, ly] = leaves[d]
      const p = path(s, curveH(lx + 28, ly, 286, rowY(i) + 18, 0.6), d === 'B' ? 'ln sig w3' : 'ln slate', { opacity: d === 'B' ? 1 : 0.55 })
      ;(d === 'B' ? ptrB : ptrs).push(p)
    })
    // Cassandra: uma partição por chave, já ordenada (mais recente primeiro)
    const csHead = g(s)
    diamond(csHead, 1092, 24, 20, 'f-cs')
    text(csHead, 1114, 36, 'Cassandra', 't-l c-ink')
    const parts = {}, slots = {}
    ;['A', 'B', 'C'].forEach((k, j) => {
      const x = 1080 + j * 220
      const pg_ = g(s)
      parts[k] = rect(pg_, x, 60, 200, 412, k === 'B' ? 'box sig thick' : 'box cs', { rx: 8 })
      text(pg_, x + 20, 96, `partição ${k}`, 't-xs c-ink')
      const evs = EVT.map((e, i) => [...e, i]).filter((e) => e[0] === k).sort((a, b) => b[1].localeCompare(a[1]))
      evs.forEach(([d, t, i], n) => {
        const rg = g(s)
        rect(rg, x + 14, 116 + n * 44, 172, 36, k === 'B' ? 'f-sigd' : 'f-cs-d', { rx: 4 })
        text(rg, x + 30, 116 + n * 44 + 27, `${d} ${t}`, 't-mono c-ink2')
        slots[i] = { el: rg, x: x + 100, y: 116 + n * 44 + 18 }
      })
    })
    const query = text(s, 860, 512, 'consulta: device = B', 't-s c-sig', { 'text-anchor': 'middle' })
    // quadro comparativo
    const head = g(s)
    text(head, 330, 568, 'PostgreSQL', 't-s c-slate')
    text(head, 1030, 568, 'Cassandra', 't-s c-slate')
    const trows = ROWS3.map(([a, p, c], j) => {
      const tg = g(s)
      const y = 628 + j * 54
      line(tg, 0, y - 38, 1720, y - 38, 'grid')
      text(tg, 0, y, a, 't-s c-ink b')
      text(tg, 330, y, p, 't-s c-ink2')
      text(tg, 1030, y, c, 't-s c-ink2')
      return tg
    })
    sec._r = { s, chips, pgHead, csHead, table, pgRows, tree, edges, tnodes, leafEls, treeLab, hl, ptrs, ptrB, parts, slots, query, head, trows, rowY }
  },
  play(tl, sec) {
    const r = sec._r
    tl.fadeIn([r.pgHead, r.csHead], 0, 500)
    tl.stagger(r.chips, (e, at) => tl.fadeUp(e, at, 450, 20), { at: 0, step: 70 })
    tl.fadeIn([r.table, ...Object.values(r.parts)], 300, 500)
    EVT.forEach(([d, t], i) => {
      const at = 900 + i * 240
      const sy = 80 + i * 50
      const toPg = tl.spawn(r.s, 'path', { d: curveH(760, sy, 664, r.rowY(i) + 18, 0.5), class: 'route' })
      const sl = r.slots[i]
      const toCs = tl.spawn(r.s, 'path', { d: curveH(960, sy, sl.x - 86, sl.y, 0.5), class: 'route' })
      tl.travel(toPg, { at, dur: 620, cls: 'p-pg', shape: 'pill', label: `${d} ${t}` })
      tl.travel(toCs, { at, dur: 620, cls: 'p-cs', shape: 'pill', label: `${d} ${t}` })
      tl.fadeIn(r.pgRows[i], at + 560, 200)
      tl.fadeIn(sl.el, at + 560, 200)
    })
    tl.pop(r.tnodes, 2850, 400)
    tl.draw(r.edges, 2950, 500)
    tl.pop(r.leafEls, 3150, 400)
    tl.fadeIn(r.treeLab, 3200, 400)
    tl.stagger(r.ptrs, (e, at) => tl.draw(e, at, 450), { at: 3400, step: 60 })
    tl.fadeIn(r.query, 3800, 400)
    tl.draw(r.hl[0], 3950, 300)
    tl.draw(r.hl[1], 4250, 300)
    tl.stagger(r.ptrB, (e, at) => tl.draw(e, at, 400), { at: 4550, step: 80 })
    r.pgRows.forEach((rg, i) => { if (EVT[i][0] === 'B') tl.tint(rg.firstChild, 'fill', '#2a3946', 'rgba(231,180,90,0.28)', 4750, 300) })
    tl.tint(r.parts.B, 'stroke', '#1aa8b9', '#e7b45a', 4550, 400)
    tl.ring(r.s, 1400, 266, { at: 4550, r: 150 })
    tl.fadeIn(r.head, 3300, 400)
    tl.stagger(r.trows, (e, at) => tl.fadeUp(e, at, 450, 18), { at: 3400, step: 140 })
  },
}

/* ---------------------------------------------------------------- 04 · modelagem */
const FIELDS = ['event_id', 'occurred_at', 'device_id', 'source_ip', 'category', 'event_type', 'severity', 'outcome', 'message', 'metadata']
const IDX = ['events_device_time_idx', 'events_ip_time_idx', 'events_alert_severity_time_idx', 'events_time_cover_idx']
const PROJ = [['events_by_device_day', 'chaves'], ['events_by_ip_day', 'chaves'], ['alerts_by_severity_day', 'só alertas']]
const modelagem = {
  build(sec) {
    const s = stage(sec, { x: 100, y: 180, w: 1720, h: 860 })
    const pgHead = g(s)
    circle(pgHead, 12, 24, 12, 'f-pg')
    text(pgHead, 36, 36, 'PostgreSQL · normalizado', 't-l c-ink')
    const events = g(s)
    rect(events, 0, 70, 580, 190, 'box pg', { rx: 10 })
    text(events, 24, 118, 'events', 't-mono-m c-ink')
    text(events, 24, 158, 'PK event_id · FK device_id', 't-xs c-slate')
    const evRows = [0, 1, 2].map((k) => rect(events, 24, 180 + k * 26, 532, 16, k === 2 ? 'f-pg' : 'f-pg-d', { rx: 3 }))
    const reg = box(s, 0, 280, 280, 90, 'event_registry', 'reserva do UUID', { cls: 'box pg', tcls: 't-mono c-ink', ty: 42, sy: 76 })
    const dev = box(s, 300, 280, 280, 90, 'devices', 'dispositivos', { cls: 'box pg', tcls: 't-mono c-ink', ty: 42, sy: 76 })
    const idxHead = text(s, 0, 430, 'Índices B-tree', 't-s c-ink2')
    const idx = IDX.map((n, k) => {
      const ig = g(s)
      const y = 470 + k * 52
      const glyph = g(ig)
      line(glyph, 18, y - 8, 8, y + 8, 'ln pg w3'); line(glyph, 18, y - 8, 28, y + 8, 'ln pg w3')
      circle(glyph, 18, y - 10, 6, 'f-pg'); circle(glyph, 8, y + 10, 5, 'f-pg'); circle(glyph, 28, y + 10, 5, 'f-pg')
      text(ig, 54, y + 10, n, 't-mono c-ink2')
      return { ig, glyph }
    })
    // evento lógico
    const card = g(s)
    rect(card, 650, 70, 420, 470, 'box sig thick', { rx: 12 })
    text(card, 676, 118, 'evento lógico', 't-l c-ink')
    const fields = FIELDS.map((f, k) => text(card, 676, 168 + k * 37, f, 't-mono c-ink2'))
    // Cassandra
    const csHead = g(s)
    diamond(csHead, 1152, 24, 20, 'f-cs')
    text(csHead, 1176, 36, 'Cassandra · por consulta', 't-l c-ink')
    const byId = box(s, 1140, 70, 580, 110, 'events_by_id', 'canônica: conteúdo, revisão, estado', { cls: 'box cs', tcls: 't-mono-m c-ink', ty: 46, sy: 88 })
    const proj = PROJ.map(([n, tag], k) => {
      const y = 200 + k * 90
      const pgp = g(s)
      rect(pgp, 1140, y, 580, 76, 'box cs', { rx: 10 })
      text(pgp, 1164, y + 48, n, 't-mono c-ink')
      text(pgp, 1696, y + 48, tag, 't-xs c-slate', { 'text-anchor': 'end' })
      return pgp
    })
    const cnt = g(s)
    rect(cnt, 1140, 480, 580, 120, 'box cs', { rx: 10 })
    text(cnt, 1164, 526, 'event_counts_by_day', 't-mono c-ink')
    text(cnt, 1696, 526, 'counter', 't-xs c-sig', { 'text-anchor': 'end' })
    text(cnt, 1164, 572, '(dia, hora, categoria, severidade)', 't-xs c-slate')
    const plus = text(s, 1696, 572, '+1', 't-l c-sig', { 'text-anchor': 'end' })
    // números
    const stats = [
      [0, '1', 'c-pg', 'linha por evento · PostgreSQL', ''],
      [600, '3–4', 'c-cs', 'linhas por evento · Cassandra', '+ 1 incremento de contador'],
      [1160, int(F.bulk.csLive), 'c-cs', 'linhas vivas no Cassandra', `${int(F.bulk.logical)} eventos lógicos`],
    ].map(([x, n, c, l1, l2]) => {
      const sg = g(s)
      const num = text(sg, x, 752, n, `t-num ${c}`, { style: 'font-size:96px' })
      text(sg, x, 800, l1, 't-s c-ink2')
      if (l2) text(sg, x, 840, l2, 't-xs c-slate')
      return { sg, num }
    })
    sec._r = { s, pgHead, csHead, events, evRows, reg, dev, idxHead, idx, card, fields, byId, proj, cnt, plus, stats }
  },
  play(tl, sec) {
    const r = sec._r
    const s = r.s
    tl.fadeIn([r.pgHead, r.csHead], 0, 500)
    tl.pop(r.card, 0, 600, 0.85)
    tl.stagger(r.fields, (e, at) => tl.slideIn(e, at, 380, -24), { at: 200, step: 80 })
    tl.fadeIn([r.events, r.reg, r.dev, r.idxHead, r.byId, ...r.proj, r.cnt], 350, 500)
    tl.fadeIn(r.idx.map((i) => i.ig), 350, 500)
    const go = (d, at, label, cls) => tl.travel(tl.spawn(s, 'path', { d, class: 'route' }), { at, dur: 680, cls, shape: 'pill', label })
    go('M650 200 C 610 200, 620 180, 580 180', 1100, 'evento', 'p-pg')
    tl.growX(r.evRows[2], 1700, 450)
    tl.ring(s, 580, 180, { at: 1700, r: 26, cls: 'ring-pg' })
    go('M650 300 C 615 300, 300 330, 280 330', 1350, 'event_id', 'p-pg')
    tl.ring(s, 140, 330, { at: 1980, r: 30, cls: 'ring-pg' })
    r.idx.forEach((ix, k) => {
      tl.travel(tl.spawn(s, 'path', { d: `M650 420 C 600 420, 620 ${470 + k * 52}, 580 ${470 + k * 52}`, class: 'route' }), { at: 1650 + k * 110, dur: 600, cls: 'p-pg', r: 8 })
      tl.pop(ix.glyph, 2200 + k * 110, 420)
    })
    go('M1070 200 C 1110 200, 1100 125, 1140 125', 2650, 'evento', 'p-cs')
    tl.ring(s, 1140, 125, { at: 3300, r: 30, cls: 'ring-cs' })
    r.proj.forEach((p, k) => {
      const y = 238 + k * 90
      go(`M1070 ${300 + k * 40} C 1110 ${300 + k * 40}, 1100 ${y}, 1140 ${y}`, 3050 + k * 170, 'chave', 'p-cs')
      tl.ring(s, 1140, y, { at: 3700 + k * 170, r: 26, cls: 'ring-cs' })
    })
    go('M1070 470 C 1110 470, 1100 540, 1140 540', 3700, '+1', 'p-sig')
    tl.pop(r.plus, 4350, 500)
    tl.stagger(r.stats.map((x) => x.sg), (e, at) => tl.fadeUp(e, at, 600), { at: 4300, step: 220 })
    tl.count(r.stats[2].num, F.bulk.csLive, { at: 4750, dur: 1100, fmt: int })
  },
}

/* -------------------------------------------------------------- 05 · arquitetura */
const arquitetura = {
  build(sec) {
    const s = stage(sec, { x: 100, y: 180, w: 1720, h: 860 })
    const wires = {
      gen: path(s, 'M210 170 L210 250', 'ln sig w3'),
      lpgA: path(s, 'M420 300 C 530 300, 530 285, 640 285', 'ln pg w3'),
      lpgB: path(s, 'M1100 285 C 1210 285, 1210 160, 1320 160', 'ln pg w3'),
      lcsA: path(s, 'M420 380 C 530 380, 530 350, 640 350', 'ln cs w3'),
      lcsB: path(s, 'M1100 350 C 1210 350, 1210 590, 1320 590', 'ln cs w3'),
      dA: path(s, 'M420 660 C 530 660, 530 690, 640 690', 'ln sig w3'),
      dB: path(s, 'M1100 690 C 1210 690, 1210 650, 1320 650', 'ln sig w3'),
    }
    const routes = {
      gen: path(s, 'M210 170 L210 250', 'route'),
      pg: path(s, 'M420 300 C 530 300, 530 285, 640 285 L1100 285 C 1210 285, 1210 160, 1320 160', 'route'),
      cs: path(s, 'M420 380 C 530 380, 530 350, 640 350 L1100 350 C 1210 350, 1210 590, 1320 590', 'route'),
      dash: path(s, 'M420 660 C 530 660, 530 690, 640 690 L1100 690 C 1210 690, 1210 650, 1320 650', 'route'),
    }
    const gen = box(s, 0, 20, 420, 150, 'Gerador Python', 'seed fixa · chunks de 1.000', { cls: 'box sig', ty: 66, sy: 116 })
    const load = g(s)
    rect(load, 0, 250, 420, 190, 'box sig', { rx: 10 })
    text(load, 26, 304, 'Carregador', 't-l c-ink')
    text(load, 26, 348, 'load_bulk.py', 't-mono c-sig')
    text(load, 26, 390, 'um processo por banco', 't-xs c-slate')
    text(load, 26, 426, 'checkpoint por chunk', 't-xs c-slate')
    const dash = g(s)
    rect(dash, 0, 560, 420, 200, 'box sig', { rx: 10 })
    text(dash, 26, 614, 'Dashboard Svelte 5', 't-l c-ink')
    text(dash, 26, 658, 'proxy Vite → /api', 't-xs c-slate')
    const bars = [40, 70, 50, 90, 64].map((h, i) => rect(dash, 300 + i * 20, 742 - h, 12, h, 'f-sig', { rx: 2 }))
    const api = g(s)
    rect(api, 640, 150, 460, 600, 'box thick', { rx: 14 })
    text(api, 668, 214, 'API Rust', 't-h c-ink')
    text(api, 668, 256, 'Axum + Tokio', 't-s c-slate')
    text(api, 668, 452, '/api/{source}/…', 't-mono c-ink2')
    text(api, 668, 502, 'CRUD, Q1–Q3 e painel', 't-xs c-ink2')
    text(api, 668, 552, 'Server-Timing: db', 't-mono c-ink2')
    text(api, 668, 602, 'erros sanitizados', 't-xs c-ink2')
    const pg = g(s)
    rect(pg, 1320, 60, 400, 200, 'box pg thick', { rx: 10 })
    circle(pg, 1350, 110, 12, 'f-pg')
    text(pg, 1374, 122, 'PostgreSQL 17', 't-l c-ink')
    text(pg, 1346, 172, 'SQLx · transação ACID', 't-xs c-slate')
    text(pg, 1346, 214, 'agrega na leitura', 't-xs c-slate')
    const cs = g(s)
    rect(cs, 1320, 480, 400, 220, 'box cs thick', { rx: 10 })
    diamond(cs, 1350, 530, 20, 'f-cs')
    text(cs, 1374, 542, 'Cassandra 5', 't-l c-ink')
    text(cs, 1346, 592, 'driver Scylla', 't-xs c-slate')
    text(cs, 1346, 632, 'LWT + logged batch', 't-xs c-slate')
    text(cs, 1346, 672, 'contadores do painel', 't-xs c-slate')
    const labs = [
      text(s, 452, 270, 'postgresql', 't-mono c-pg'),
      text(s, 452, 420, 'cassandra', 't-mono c-cs'),
      text(s, 452, 640, 'GET /api/…', 't-mono c-sig'),
    ]
    const capA = text(s, 0, 812, 'Carga: dois processos independentes, um por banco, sem escrita dupla', 't-s c-ink2')
    const capB = text(s, 0, 852, 'Consulta: o dashboard escolhe a fonte; a API consulta só esse banco', 't-s c-ink2')
    sec._r = { s, wires, routes, gen, load, dash, bars, api, pg, cs, labs, capA, capB }
  },
  play(tl, sec) {
    const r = sec._r
    const s = r.s
    tl.stagger([r.gen, r.load, r.dash, r.api, r.pg, r.cs], (e, at) => tl.fadeUp(e, at, 550, 24), { at: 0, step: 110 })
    tl.draw(Object.values(r.wires), 650, 650)
    tl.fadeIn(r.labs, 900, 400)
    for (let i = 0; i < 6; i++) tl.travel(r.routes.gen, { at: 1250 + i * 140, dur: 420, cls: 'p-sig', r: 7 })
    tl.fadeUp(r.capA, 1300, 500)
    for (let i = 0; i < 7; i++) {
      tl.travel(r.routes.pg, { at: 1500 + i * 210, dur: 1150, cls: 'p-pg', r: 9, ease: 'linear' })
      tl.travel(r.routes.cs, { at: 1605 + i * 210, dur: 1150, cls: 'p-cs', r: 9, ease: 'linear' })
      tl.ring(s, 1320, 160, { at: 2650 + i * 210, r: 22, cls: 'ring-pg', dur: 500 })
      tl.ring(s, 1320, 590, { at: 2755 + i * 210, r: 22, cls: 'ring-cs', dur: 500 })
    }
    tl.fadeUp(r.capB, 3600, 500)
    tl.ring(s, 420, 660, { at: 3650, r: 30 })
    tl.travel(r.routes.dash, { at: 3700, dur: 900, cls: 'p-sig', shape: 'pill', label: 'GET' })
    tl.ring(s, 1320, 650, { at: 4580, r: 40, cls: 'ring-cs' })
    tl.travel(r.routes.dash, { at: 4680, dur: 900, cls: 'p-cs', shape: 'pill', label: 'JSON', reverse: true })
    tl.stagger(r.bars, (e, at) => tl.growY(e, at, 360), { at: 5520, step: 25 })
  },
}

export default { capa, cassandra, comparacao, modelagem, arquitetura }
