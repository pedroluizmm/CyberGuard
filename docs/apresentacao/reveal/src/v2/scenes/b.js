// Cenas 06–09: massa de dados, processamento das consultas, pré-agregação e metodologia.
import { stage, g, text, rect, circle, line, path, diamond, curveH, rng } from '../svg.js'
import { F } from '../../js/facts.js'
import { int, fmt, gb } from '../../js/format.js'

const $ = (sec, q) => sec.querySelector(q)
const msf = (v) => `${fmt(v, 2)} ms`

/* ------------------------------------------------------------------ 06 · massa */
const massa = {
  build(sec) {
    const b = F.bulk
    const s = stage(sec, { x: 100, y: 180, w: 1720, h: 860 })
    const seed = g(s)
    circle(seed, 70, 90, 62, 'box sig')
    text(seed, 70, 100, 'seed', 't-s c-ink', { 'text-anchor': 'middle' })
    const seedVal = text(s, 70, 196, String(b.seed), 't-mono c-sig', { 'text-anchor': 'middle' })
    const a1 = path(s, 'M132 90 L190 90', 'ln sig w3')
    const gen = g(s)
    rect(gen, 190, 30, 400, 120, 'box sig', { rx: 10 })
    text(gen, 214, 82, 'event(i) = f(seed, i)', 't-mono c-ink')
    text(gen, 214, 126, 'determinístico', 't-xs c-slate')
    const a2 = path(s, 'M590 90 L640 90', 'ln sig w3')
    const chunks = Array.from({ length: 12 }, (_, k) => rect(s, 650 + k * 52, 69, 42, 42, 'f-sig', { rx: 5, opacity: 0.85 }))
    const chunkLab = text(s, 650, 160, 'chunks de 1.000 eventos', 't-xs c-slate')
    const a3 = path(s, 'M1274 90 L1320 90', 'ln sig w3')
    const man = g(s)
    rect(man, 1320, 20, 400, 140, 'box sig', { rx: 10 })
    text(man, 1346, 76, 'manifesto', 't-l c-ink')
    text(man, 1346, 122, 'SHA-256 de cada chunk', 't-xs c-slate')
    const facts = text(s, 0, 252, `${b.days} dias UTC · ${b.devices} dispositivos · ${int(b.ips)} IPs · ${b.campaigns} campanhas de ataque`, 't-m c-ink2')
    // crescimento 1 → 5 M (mesmos eventos nos dois bancos)
    const growLab = text(s, 0, 330, 'eventos carregados em cada banco', 't-s c-slate')
    const track = rect(s, 0, 356, 1720, 88, 'f-dim', { rx: 8 })
    const barPg = rect(s, 0, 360, 1720, 38, 'f-pg', { rx: 6 })
    const barCs = rect(s, 0, 402, 1720, 38, 'f-cs', { rx: 6 })
    const mx = (n) => (n / 5) * 1720
    const marks = [1, 2, 3, 4, 5].map((n) => {
      const mg = g(s)
      const anchor = n === 5 ? 'end' : 'middle'
      if (n < 5) line(mg, mx(n), 348, mx(n), 452, 'ln ink w3')
      text(mg, mx(n), 494, `${n} M`, 't-m c-ink b', { 'text-anchor': anchor })
      text(mg, mx(n), 532, '22/22 ✓', 't-xs c-ok', { 'text-anchor': anchor })
      return mg
    })
    const note20 = text(s, 0, 588, 'Tentativa de 20 M (Arch Linux): incompleta, sem validação conjunta e sem benchmark', 't-xs c-slate')
    const ind = [
      [0, int(b.events), 'c-ink', 'eventos em cada banco', `5 M + ${b.sample} da amostra`],
      [560, '22/22', 'c-ok', 'verificações por marco', 'Windows (1?5 M); Arch (5 M)'],
      [1000, int(b.cells), 'c-ink', 'células do rollup', '= agregação SQL'],
    ].map(([x, n, c, l1, l2]) => {
      const ig = g(s)
      const num = text(ig, x, 742, n, `t-num ${c}`, { style: 'font-size:92px' })
      text(ig, x, 790, l1, 't-s c-ink2')
      text(ig, x, 830, l2, 't-xs c-slate')
      return { ig, num }
    })
    const disk = g(s)
    text(disk, 1360, 676, 'Disco · 5 M (WSL2/Docker)', 't-xs c-slate')
    text(disk, 1360, 718, 'PostgreSQL', 't-xs c-ink2')
    const dPg = rect(disk, 1360, 730, 220, 28, 'f-pg', { rx: 4 })
    text(disk, 1592, 754, gb(b.pgDb, 2), 't-s c-ink')
    text(disk, 1360, 798, 'Cassandra (keyspace)', 't-xs c-ink2')
    const dCs = rect(disk, 1360, 810, (220 * b.csKs) / b.pgDb, 28, 'f-cs', { rx: 4 })
    text(disk, 1372 + (220 * b.csKs) / b.pgDb, 834, gb(b.csKs, 2), 't-s c-ink')
    sec._r = { s, seed, seedVal, a1, gen, a2, chunks, chunkLab, a3, man, facts, growLab, track, barPg, barCs, marks, note20, ind, disk, dPg, dCs }
  },
  play(tl, sec) {
    const r = sec._r
    const s = r.s
    tl.pop(r.seed, 0, 500)
    tl.fadeIn(r.seedVal, 200, 400)
    tl.draw(r.a1, 300, 300)
    tl.fadeIn(r.gen, 350, 450)
    for (let i = 0; i < 3; i++) tl.travel(r.a1, { at: 500 + i * 150, dur: 320, cls: 'p-sig', r: 7 })
    tl.draw(r.a2, 750, 250)
    tl.stagger(r.chunks, (e, at) => tl.pop(e, at, 360), { at: 800, step: 55 })
    tl.fadeIn(r.chunkLab, 1000, 400)
    tl.draw(r.a3, 1450, 250)
    tl.fadeIn(r.man, 1500, 450)
    for (let i = 0; i < 4; i++) tl.travel(r.a3, { at: 1550 + i * 110, dur: 280, cls: 'p-sig', r: 7 })
    tl.fadeUp(r.facts, 1700, 500)
    tl.fadeIn([r.growLab, r.track], 1900, 400)
    // a barra para em cada marco validado (1, 2, 3, 4 e 5 M)
    const stops = [[0, 0], [0.14, 0.2], [0.22, 0.2], [0.36, 0.4], [0.44, 0.4], [0.56, 0.6], [0.64, 0.6], [0.76, 0.8], [0.84, 0.8], [0.97, 1], [1, 1]]
    for (const bar of [r.barPg, r.barCs]) {
      bar.style.transformBox = 'fill-box'; bar.style.transformOrigin = 'left center'
      tl.add(bar, stops.map(([o, v]) => ({ offset: o, scale: `${v} 1` })), { at: 2000, dur: 2600, ease: 'linear' })
    }
    const hits = [0.14, 0.36, 0.56, 0.76, 0.97]
    r.marks.forEach((m, k) => tl.pop(m, 2000 + 2600 * hits[k] - 80, 420, 0.6))
    const seg = (p) => { // valor exibido acompanha a barra
      for (let i = 1; i < stops.length; i++) {
        const [o0, v0] = stops[i - 1], [o1, v1] = stops[i]
        if (p <= o1) return v0 + ((p - o0) / (o1 - o0 || 1)) * (v1 - v0)
      }
      return 1
    }
    tl.fadeIn(r.ind[0].ig, 2000, 400)
    tl.count(r.ind[0].num, F.bulk.events, { at: 2000, dur: 2600, ease: seg, fmt: int })
    tl.fadeUp(r.ind[1].ig, 4300, 500)
    tl.fadeUp(r.ind[2].ig, 4450, 500)
    tl.count(r.ind[2].num, F.bulk.cells, { at: 4450, dur: 900, fmt: int })
    tl.fadeIn(r.disk, 4550, 500)
    tl.growX([r.dPg, r.dCs], 4650, 600)
    tl.fadeIn(r.note20, 4800, 500)
  },
}

/* --------------------------------------------------------------- 07 · consultas */
const consultas = {
  build(sec) {
    const q = F.q1w5
    const s = stage(sec, { x: 100, y: 210, w: 1720, h: 830 })
    const pgHead = g(s)
    circle(pgHead, 12, 22, 12, 'f-pg')
    text(pgHead, 36, 34, 'PostgreSQL', 't-l c-ink')
    text(pgHead, 290, 34, 'índice events_device_time_idx', 't-mono c-slate')
    // B-tree: raiz, nível interno e folhas encadeadas
    const tree = g(s)
    const L2 = [120, 330, 540]
    const leafX = (i) => 20 + i * 70
    const edges = []
    L2.forEach((x) => edges.push(path(tree, `M330 114 L${x} 160`, 'ln pg w3')))
    L2.forEach((x, j) => [0, 1, 2].forEach((k) => edges.push(path(tree, `M${x} 204 L${leafX(j * 3 + k) + 28} 260`, 'ln pg w3'))))
    const chain = []
    for (let i = 0; i < 8; i++) chain.push(path(tree, `M${leafX(i) + 56} 280 L${leafX(i + 1)} 280`, 'ln slate w3'))
    const root = rect(tree, 285, 70, 90, 44, 'box pg', { rx: 8 })
    const mids = L2.map((x) => rect(tree, x - 45, 160, 90, 44, 'box pg', { rx: 8 }))
    const leaves = Array.from({ length: 9 }, (_, i) => rect(tree, leafX(i), 260, 56, 40, i >= 3 && i <= 5 ? 'box sig' : 'box pg', { rx: 6 }))
    const hl = [path(s, 'M330 114 L330 160', 'ln sig w6 round'), path(s, `M330 204 L${leafX(3) + 28} 260`, 'ln sig w6 round'),
      path(s, `M${leafX(3) + 56} 280 L${leafX(4)} 280`, 'ln sig w6'), path(s, `M${leafX(4) + 56} 280 L${leafX(5)} 280`, 'ln sig w6')]
    const scanRoute = path(s, `M330 92 L330 182 L${leafX(3) + 28} 280 L${leafX(5) + 28} 280`, 'route')
    const out = path(s, `M${leafX(5) + 56} 280 C 700 280, 700 234, 756 234`, 'ln pg w3')
    const resLab = text(s, 760, 96, 'página: 100 linhas completas', 't-xs c-slate')
    const rows = Array.from({ length: 6 }, (_, k) => rect(s, 760, 120 + k * 40, 480, 28, 'f-pg-d', { rx: 4 }))
    const pgNum = text(s, 1320, 150, msf(q.pgdb), 't-num c-pg', { style: 'font-size:92px' })
    const pgL1 = text(s, 1320, 196, 'DB Time · 1 consulta', 't-xs c-slate')
    const pgL2 = text(s, 1320, 246, `HTTP ${msf(q.pg)}`, 't-s c-ink2')
    // Cassandra: partição → projeção (só chaves) → leitura canônica por candidato → filtro
    const csHead = g(s)
    diamond(csHead, 12, 442, 20, 'f-cs')
    text(csHead, 36, 454, 'Cassandra', 't-l c-ink')
    text(csHead, 240, 454, '7 partições (device_id, dia)', 't-mono c-slate')
    const parts = Array.from({ length: 7 }, (_, i) => rect(s, i * 66, 490, 54, 270, i === 6 ? 'box sig thick' : 'box cs', { rx: 6 }))
    const cands = Array.from({ length: 8 }, (_, k) => rect(s, 520, 500 + k * 32, 200, 20, 'f-cs-d', { rx: 10 }))
    const candLab = text(s, 620, 798, 'candidatos: só chaves', 't-xs c-slate', { 'text-anchor': 'middle' })
    const byId = g(s)
    rect(byId, 820, 490, 260, 270, 'box cs', { rx: 10 })
    text(byId, 844, 536, 'events_by_id', 't-mono c-ink')
    text(byId, 844, 578, '1 leitura por', 't-xs c-ink2')
    text(byId, 844, 614, 'candidato', 't-xs c-ink2')
    const lanes = []
    for (let r_ = 0; r_ < 4; r_++) for (let c = 0; c < 8; c++) lanes.push(circle(byId, 860 + c * 26, 660 + r_ * 26, 7, 'f-cs'))
    const a1 = path(s, 'M720 625 L820 625', 'ln cs w3')
    const a2 = path(s, 'M1080 630 L1120 630', 'ln cs w3')
    const filt = g(s)
    rect(filt, 1120, 560, 140, 140, 'box cs', { rx: 10 })
    text(filt, 1190, 620, 'filtra', 't-xs c-ink2', { 'text-anchor': 'middle' })
    text(filt, 1190, 662, 'active', 't-mono c-ink', { 'text-anchor': 'middle' })
    const csNum = text(s, 1320, 600, msf(q.csdb), 't-num c-cs', { style: 'font-size:92px' })
    const csL1 = text(s, 1320, 646, 'DB Time · projeção + canônica', 't-xs c-slate')
    const csL2 = text(s, 1320, 696, `HTTP ${msf(q.cs)}`, 't-s c-ink2')
    const verdict = text(s, 1320, 800, `PostgreSQL ${fmt(q.ratio, 2)}× (HTTP)`, 't-s c-sig b')
    sec._r = { s, q, pgHead, tree, edges, chain, root, mids, leaves, hl, scanRoute, out, resLab, rows, pgNum, pgL1, pgL2, csHead, parts, cands, candLab, byId, lanes, a1, a2, filt, csNum, csL1, csL2, verdict }
  },
  play(tl, sec) {
    const r = sec._r
    const s = r.s
    tl.fadeIn(r.pgHead, 0, 400)
    tl.pop(r.root, 100, 400)
    tl.draw(r.edges.slice(0, 3), 250, 350)
    tl.pop(r.mids, 400, 400)
    tl.draw(r.edges.slice(3), 550, 350)
    tl.stagger(r.leaves, (e, at) => tl.pop(e, at, 350), { at: 650, step: 35 })
    tl.draw(r.chain, 950, 300)
    tl.ring(s, 330, 92, { at: 1050, r: 50 })
    tl.travel(r.scanRoute, { at: 1100, dur: 1100, cls: 'p-sig', r: 10, ease: 'linear' })
    r.hl.forEach((h, i) => tl.draw(h, 1100 + i * 260, 300))
    ;[3, 4, 5].forEach((i, k) => tl.tint(r.leaves[i], 'stroke', '#9085e9', '#e7b45a', 1550 + k * 220, 250))
    tl.draw(r.out, 2150, 350)
    tl.fadeIn(r.resLab, 2150, 300)
    tl.stagger(r.rows, (e, at) => tl.growX(e, at, 300), { at: 2300, step: 60 })
    tl.count(r.pgNum, r.q.pgdb, { at: 1100, dur: 1500, fmt: msf })
    tl.fadeIn([r.pgL1, r.pgL2], 2400, 400)
    // Cassandra
    tl.fadeIn(r.csHead, 2600, 400)
    tl.stagger(r.parts, (e, at) => tl.pop(e, at, 350), { at: 2700, step: 50 })
    tl.ring(s, 6 * 66 + 27, 625, { at: 3150, r: 80 })
    tl.tint(r.parts[6], 'stroke', '#1aa8b9', '#e7b45a', 3150, 300)
    r.cands.forEach((c, k) => {
      const d = curveH(450, 560 + k * 20, 520, 510 + k * 32, 0.5)
      tl.travel(tl.spawn(s, 'path', { d, class: 'route' }), { at: 3300 + k * 60, dur: 380, cls: 'p-cs', r: 7 })
      tl.growX(c, 3600 + k * 60, 280)
    })
    tl.fadeIn(r.candLab, 3400, 300)
    tl.draw(r.a1, 3950, 250)
    tl.fadeIn(r.byId, 3700, 300)
    r.lanes.forEach((l, k) => {
      const d = `M720 ${510 + (k % 8) * 32} C 770 ${510 + (k % 8) * 32}, 790 ${660 + Math.floor(k / 8) * 26}, ${860 + (k % 8) * 26} ${660 + Math.floor(k / 8) * 26}`
      const route = tl.spawn(s, 'path', { d, class: 'route' })
      tl.travel(route, { at: 4000 + k * 22, dur: 420, cls: 'p-cs', r: 5 })
      tl.pop(l, 4380 + k * 22, 250)
    })
    tl.draw(r.a2, 5100, 200)
    tl.fadeIn(r.filt, 5100, 300)
    tl.ring(s, 1190, 630, { at: 5250, r: 70, cls: 'ring-cs' })
    tl.count(r.csNum, r.q.csdb, { at: 3100, dur: 2300, fmt: msf })
    tl.fadeIn([r.csL1, r.csL2], 5300, 400)
    tl.fadeUp(r.verdict, 5500, 500)
  },
}

/* ---------------------------------------------------------- 08 · pré-agregação */
const preagregacao = {
  build(sec) {
    const p5 = F.e4w[5]
    const covered = p5.covered
    const s = stage(sec, { x: 100, y: 210, w: 1720, h: 830 })
    const pgHead = g(s)
    circle(pgHead, 12, 22, 12, 'f-pg')
    text(pgHead, 36, 34, 'PostgreSQL · agrega na leitura', 't-l c-ink')
    const COLS = 42, ROWS = 15
    const dots = []
    for (let c = 0; c < COLS; c++) for (let r_ = 0; r_ < ROWS; r_++) dots.push({ c, el: circle(s, 10 + c * 19, 80 + r_ * 19, 5, 'f-pg', { opacity: 0.55 }) })
    const per = covered / (COLS * ROWS)
    const dotLab = text(s, 0, 392, `cada ponto ≈ ${int(Math.round(per / 10) * 10)} entradas do índice de cobertura`, 't-xs c-slate')
    const grid = (x0, y0, cls) => {
      const cells = []
      for (let c = 0; c < 7; c++) for (let r_ = 0; r_ < 8; r_++) cells.push(rect(s, x0 + c * 26, y0 + r_ * 22, 20, 16, cls, { rx: 2 }))
      return cells
    }
    const pgResLab = text(s, 620, 446, 'resultado', 't-xs c-slate')
    const pgRes = grid(620, 462, 'f-pg')
    const pgNum = text(s, 0, 522, int(covered), 't-num c-ink', { style: 'font-size:92px' })
    const pgL1 = text(s, 0, 568, 'entradas lidas e agrupadas', 't-s c-ink2')
    const pgL2 = text(s, 0, 616, `${fmt(p5.pgdb, 1)} ms no banco`, 't-l c-pg')
    // Cassandra: contadores mantidos na escrita
    const csHead = g(s)
    diamond(csHead, 932, 22, 20, 'f-cs')
    text(csHead, 956, 34, 'Cassandra · lê contadores prontos', 't-l c-ink')
    const counters = []
    for (let c = 0; c < 7; c++) for (let r_ = 0; r_ < 12; r_++) counters.push(rect(s, 940 + c * 50, 80 + r_ * 24, 44, 18, 'f-cs-d', { rx: 3 }))
    const cntLab = text(s, 940, 400, '7 dias × hora × categoria × severidade', 't-xs c-slate')
    const write = g(s)
    text(write, 1340, 118, 'na escrita', 't-s c-ink b')
    text(write, 1340, 158, '+1 no contador de', 't-xs c-ink2')
    text(write, 1340, 194, '(dia, hora, categoria,', 't-xs c-ink2')
    text(write, 1340, 230, 'severidade)', 't-xs c-ink2')
    const csResLab = text(s, 1530, 446, 'resultado', 't-xs c-slate')
    const csRes = grid(1530, 462, 'f-cs')
    const csNum = text(s, 920, 522, '≤ 2.520', 't-num c-ink', { style: 'font-size:92px' })
    const csL1 = text(s, 920, 568, 'contadores lidos, em 7 partições', 't-s c-ink2')
    const csL2 = text(s, 920, 616, `${fmt(p5.csdb, 2)} ms no banco`, 't-l c-cs')
    // comparação em escala linear: o que cada consulta processa
    const cmpLab = text(s, 0, 704, 'itens processados por consulta · escala linear', 't-xs c-slate')
    const barPg = rect(s, 0, 722, 1720, 40, 'f-pg', { rx: 4 })
    const barPgT = text(s, 1700, 752, int(covered), 't-s c-dark b', { 'text-anchor': 'end' })
    const barCs = rect(s, 0, 776, Math.max(4, (1720 * 2520) / covered), 40, 'f-cs', { rx: 2 })
    const barCsT = text(s, 22, 806, `≤ 2.520 · cerca de ${int(Math.round(covered / 2520))}× menos`, 't-s c-ink2')
    sec._r = { s, covered, p5, pgHead, dots, dotLab, pgResLab, pgRes, pgNum, pgL1, pgL2, csHead, counters, cntLab, write, csResLab, csRes, csNum, csL1, csL2, cmpLab, barPg, barPgT, barCs, barCsT }
  },
  play(tl, sec) {
    const r = sec._r
    const s = r.s
    const R = rng(5)
    tl.fadeIn([r.pgHead, r.csHead], 0, 400)
    // varredura: todas as entradas do intervalo passam pela agregação
    r.dots.forEach(({ c, el }) => tl.add(el, [{ opacity: 0.12 }, { opacity: 1, offset: 0.35 }, { opacity: 0.55 }], { at: 350 + c * 48, dur: 520 }))
    tl.fadeIn(r.dotLab, 300, 400)
    for (let k = 0; k < 18; k++) {
      const c = Math.floor((k / 18) * 42)
      const x = 10 + c * 19, y = 80 + Math.floor(R() * 15) * 19
      const t = r.pgRes[Math.floor(R() * r.pgRes.length)]
      const d = curveH(x, y, +t.getAttribute('x') + 10, +t.getAttribute('y') + 8, 0.6)
      tl.travel(tl.spawn(s, 'path', { d, class: 'route' }), { at: 450 + c * 48, dur: 650, cls: 'p-pg', r: 6 })
    }
    tl.fadeIn(r.pgResLab, 700, 300)
    tl.stagger(r.pgRes, (e, at) => tl.fadeIn(e, at, 200), { at: 800, step: 30 })
    tl.count(r.pgNum, r.covered, { at: 350, dur: 2300, fmt: int, ease: (t) => t })
    tl.fadeIn(r.pgL1, 400, 400)
    tl.fadeUp(r.pgL2, 2700, 400)
    // escrita: cada evento incrementa um contador
    tl.fadeIn(r.write, 300, 400)
    tl.fadeIn(r.cntLab, 300, 400)
    for (let k = 0; k < 22; k++) {
      const t = r.counters[Math.floor(R() * r.counters.length)]
      const tx = +t.getAttribute('x') + 22, ty = +t.getAttribute('y') + 9
      const d = `M1530 300 C 1440 300, ${tx + 60} ${ty}, ${tx} ${ty}`
      const at = 450 + k * 85
      tl.travel(tl.spawn(s, 'path', { d, class: 'route' }), { at, dur: 520, cls: 'p-sig', r: 7 })
      tl.add(t, [{ fill: '#e7b45a' }, { fill: 'rgba(26, 168, 185, 0.30)' }], { at: at + 500, dur: 600, fill: 'none' })
    }
    // leitura: lê só os contadores
    const beam = tl.spawn(s, 'rect', { x: 930, y: 70, width: 364, height: 300, class: 'beam', rx: 8 })
    beam.style.transformBox = 'fill-box'; beam.style.transformOrigin = 'left center'
    tl.add(beam, [{ scale: '0 1', opacity: 1 }, { scale: '1 1', opacity: 1, offset: 0.6 }, { scale: '1 1', opacity: 0 }], { at: 2600, dur: 1100 })
    tl.count(r.csNum, 2520, { at: 2700, dur: 800, fmt: (v) => `≤ ${int(v)}` })
    tl.fadeIn(r.csL1, 2700, 300)
    tl.fadeIn(r.csResLab, 2900, 300)
    tl.stagger(r.csRes, (e, at) => tl.fadeIn(e, at, 160), { at: 3000, step: 9 })
    tl.fadeUp(r.csL2, 3550, 400)
    tl.fadeIn(r.cmpLab, 3800, 300)
    tl.growX(r.barPg, 3900, 800)
    tl.fadeIn(r.barPgT, 4600, 300)
    tl.pop(r.barCs, 4700, 300)
    tl.fadeIn(r.barCsT, 4800, 400)
  },
}

/* ------------------------------------------------------------- 09 · metodologia */
const STAGES = [
  ['Pré-aquecimento', '30 passadas descartadas'],
  ['Aquecimento', '5 descartados'],
  ['Medições', '30 · pares intercalados'],
  ['Equivalência', 'mesmo hash do JSON'],
  ['Resultados', 'mediana · p25–p75 · p95'],
]
const METRICS = [
  ['Latência HTTP', 'tempo percebido pelo cliente: API, banco e JSON'],
  ['DB Time', 'só o acesso ao banco, medido na API (Server-Timing)'],
  ['Mediana · p25–p75 · p95', 'resiste a picos; mostra dispersão e cauda'],
  ['Throughput', 'operações por segundo com 8 clientes (E6)'],
  ['Speedup', 'razão entre medianas, sempre no mesmo ambiente'],
]
const metodologia = {
  build(sec) {
    const s = stage(sec, { x: 100, y: 190, w: 1720, h: 850 })
    const CX = [110, 485, 860, 1235, 1610], CY = 120
    const base = path(s, `M${CX[0]} ${CY} L${CX[4]} ${CY}`, 'ln slate w3')
    const segs = CX.slice(0, 4).map((x, i) => path(s, `M${x + 80} ${CY} L${CX[i + 1] - 80} ${CY}`, 'ln sig w4'))
    const circ = CX.map((x, i) => circle(s, x, CY, 80, i === 2 ? 'box sig thick' : i === 3 ? 'box ok thick' : 'box thick'))
    const prog = path(s, `M${CX[0]} ${CY - 56} A56 56 0 1 1 ${CX[0] - 0.1} ${CY - 56}`, 'ln sig w6 round')
    const prewarm = text(s, CX[0], CY + 12, '30×', 't-l c-ink', { 'text-anchor': 'middle' })
    const warm = Array.from({ length: 5 }, (_, k) => circle(s, CX[1] - 48 + k * 24, CY, 8, 'f-slate2'))
    const strike = path(s, `M${CX[1] - 62} ${CY} L${CX[1] + 62} ${CY}`, 'ln alert w4 round')
    const meas = []
    for (let r_ = 0; r_ < 5; r_++) for (let c = 0; c < 6; c++) meas.push(circle(s, CX[2] - 45 + c * 18, CY - 36 + r_ * 18, 6, (r_ * 6 + c) % 2 ? 'f-cs' : 'f-pg'))
    const hashBars = [rect(s, CX[3] - 40, CY - 34, 80, 12, 'f-pg', { rx: 3 }), rect(s, CX[3] - 40, CY - 14, 80, 12, 'f-cs', { rx: 3 })]
    const check = path(s, `M${CX[3] - 22} ${CY + 22} L${CX[3] - 6} ${CY + 38} L${CX[3] + 24} ${CY + 8}`, 'ln ok w6 round')
    const whisk = path(s, `M${CX[4] - 52} ${CY} L${CX[4] + 52} ${CY}`, 'ln ink w3')
    const boxp = rect(s, CX[4] - 26, CY - 22, 52, 44, 'box sig', { rx: 4 })
    const med = path(s, `M${CX[4] - 4} ${CY - 22} L${CX[4] - 4} ${CY + 22}`, 'ln sig w4')
    const labels = STAGES.map(([n, d], i) => {
      const lg = g(s)
      text(lg, CX[i], 252, n, 't-l c-ink', { 'text-anchor': 'middle' })
      text(lg, CX[i], 294, d, 't-xs c-slate', { 'text-anchor': 'middle' })
      return lg
    })
    const rows = METRICS.map(([n, d], k) => {
      const mg = g(s)
      const y = 440 + k * 86
      line(mg, 0, y - 52, 1720, y - 52, 'grid')
      text(mg, 0, y, n, 't-l c-ink')
      text(mg, 560, y, d, 't-m c-ink2')
      return mg
    })
    sec._r = { s, CX, CY, base, segs, circ, prog, prewarm, warm, strike, meas, hashBars, check, whisk, boxp, med, labels, rows }
  },
  play(tl, sec) {
    const r = sec._r
    tl.draw(r.base, 0, 500)
    tl.stagger(r.circ, (e, at) => tl.pop(e, at, 450, 0.6), { at: 100, step: 110 })
    tl.stagger(r.labels, (e, at) => tl.fadeUp(e, at, 450, 16), { at: 300, step: 110 })
    tl.draw(r.prog, 900, 800, 'linear')
    tl.count(r.prewarm, 30, { at: 900, dur: 800, fmt: (v) => `${Math.round(v)}×`, ease: (t) => t })
    const seg = (i, at) => { tl.draw(r.segs[i], at, 300, 'linear'); tl.travel(r.segs[i], { at, dur: 300, cls: 'p-sig', r: 11, ease: 'linear' }) }
    seg(0, 1700)
    tl.stagger(r.warm, (e, at) => tl.pop(e, at, 300), { at: 2000, step: 70 })
    tl.draw(r.strike, 2450, 300)
    seg(1, 2750)
    tl.stagger(r.meas, (e, at) => tl.pop(e, at, 260), { at: 3050, step: 24 })
    seg(2, 3800)
    tl.growX(r.hashBars, 4100, 350)
    tl.draw(r.check, 4400, 300)
    seg(3, 4700)
    tl.draw(r.whisk, 5000, 300)
    tl.growX(r.boxp, 5150, 300, 'center')
    tl.pop(r.med, 5350, 300)
    tl.stagger(r.rows, (e, at) => tl.fadeUp(e, at, 500, 20), { at: 1800, step: 650 })
  },
}

export default { massa, consultas, preagregacao, metodologia }
