// Cenas 10–15: benchmarks de leitura, agregação, escrita, consistência, demonstração e conclusão.
// Todos os valores vêm de src/data/resultados.json (via facts.js); nada é ilustrativo.
import { el, stage, g, text, rect, circle, line, path, diamond, logScale, linScale } from '../svg.js'
import { F, W, A, pointAt, M5, readIds } from '../../js/facts.js'
import { int, fmt, ms } from '../../js/format.js'
import ensaio from '../../data/ensaio-final.json'

const $ = (sec, q) => sec.querySelector(q)
const $$ = (sec, q) => [...sec.querySelectorAll(q)]
const xr = (v, d = 2) => `${fmt(v, d)}×`

/* ------------------------------------------------------------ 10 · E1–E3 */
const OPLAB = {
  e1_read_by_id: 'READ por UUID',
  q1_device_hot_page: 'Q1 · página de 100',
  q1_device_hot_10pages: 'Q1 · 10 páginas',
  q1_device_cold_page: 'Q1 · dispositivo pouco ativo',
  q2_ip_hot_page: 'Q2 · IP de campanha',
  q3_alerts_page: 'Q3 · alertas sev. 3',
}
const e1e3 = {
  build(sec) {
    const s = stage(sec, { x: 100, y: 210, w: 1720, h: 830 })
    const X = logScale(1, 150, 470, 1150)
    const ticks = [1, 10, 100].map((v) => {
      const tg = g(s)
      line(tg, X(v), 10, X(v), 600, 'grid')
      text(tg, X(v), 650, `${v} ms`, 't-xs c-slate', { 'text-anchor': 'middle' })
      return tg
    })
    const axis = path(s, 'M470 600 L1150 600', 'ln slate w3')
    const rows = readIds.map((id, i) => {
      const p = pointAt(W[id], M5)
      const y = 50 + i * 100
      const lab = text(s, 440, y + 10, OPLAB[id], 't-s c-ink', { 'text-anchor': 'end' })
      const iqrPg = rect(s, X(p.pg.p25), y - 30, Math.max(4, X(p.pg.p75) - X(p.pg.p25)), 8, 'f-pg', { rx: 3, opacity: 0.75 })
      const iqrCs = rect(s, X(p.cs.p25), y + 22, Math.max(4, X(p.cs.p75) - X(p.cs.p25)), 8, 'f-cs', { rx: 3, opacity: 0.75 })
      const conn = line(s, X(p.pg.median), y, X(p.cs.median), y, 'ln slate w3')
      const pg = circle(s, X(p.pg.median), y, 13, 'f-pg')
      const cs = diamond(s, X(p.cs.median), y, 21, 'f-cs')
      const ratio = text(s, 1185, y + 11, `${xr(p.ratio)}${p.iqr_separated ? '' : ' †'}`, 't-mono-m c-ink')
      return { p, y, lab, iqrPg, iqrCs, conn, pg, cs, ratio }
    })
    const legend = g(s)
    circle(legend, 12, 742, 12, 'f-pg'); text(legend, 34, 752, 'PostgreSQL', 't-s c-ink2')
    diamond(legend, 240, 742, 19, 'f-cs'); text(legend, 262, 752, 'Cassandra', 't-s c-ink2')
    rect(legend, 450, 738, 40, 8, 'f-slate', { rx: 3, style: 'fill:var(--slate)' }); text(legend, 502, 752, 'faixa p25–p75 (30 medições)', 't-s c-ink2')
    const rW = F.readsW5, rA = F.readsA
    const big = text(s, 1320, 170, `${rW.wins}/6`, 't-num c-pg', { style: 'font-size:150px' })
    const panel = g(s)
    text(panel, 1320, 224, 'operações com o PostgreSQL', 't-s c-ink2')
    text(panel, 1320, 262, 'mais rápido', 't-s c-ink2')
    text(panel, 1320, 330, `${xr(rW.min)} a ${xr(rW.max)}`, 't-l c-ink')
    line(panel, 1320, 380, 1720, 380, 'grid')
    const arch = g(s)
    text(arch, 1320, 436, 'Arch Linux · 5 M', 't-s c-slate')
    text(arch, 1320, 474, 'ambiente separado', 't-xs c-slate')
    text(arch, 1320, 530, `${rA.wins}/6 · ${xr(rA.min)} a ${xr(rA.max)}`, 't-l c-ink')
    const note = g(s)
    text(note, 1320, 640, '† READ por UUID: faixas', 't-xs c-slate')
    text(note, 1320, 676, 'p25–p75 se sobrepõem', 't-xs c-slate')
    sec._r = { s, X, ticks, axis, rows, legend, big, panel, arch, note, rW }
  },
  play(tl, sec) {
    const r = sec._r
    tl.fadeIn(r.ticks, 0, 400)
    tl.draw(r.axis, 0, 500)
    tl.fadeIn(r.legend, 200, 400)
    r.rows.forEach((row, i) => {
      const at = 350 + i * 260
      const x0 = r.X(1)
      tl.fadeIn(row.lab, at, 300)
      tl.add(row.pg, [{ translate: `${x0 - r.X(row.p.pg.median)}px 0`, opacity: 0 }, { translate: '0 0', opacity: 1 }], { at, dur: 650 })
      tl.add(row.cs, [{ translate: `${x0 - r.X(row.p.cs.median)}px 0`, opacity: 0 }, { translate: '0 0', opacity: 1 }], { at: at + 120, dur: 800 })
      tl.growX(row.conn, at + 650, 350)
      tl.growX([row.iqrPg, row.iqrCs], at + 700, 350, 'center')
      tl.count(row.ratio, row.p.ratio, { at: at + 750, dur: 500, from: 1, fmt: (v) => `${xr(v)}${row.p.iqr_separated ? '' : ' †'}` })
    })
    tl.count(r.big, r.rW.wins, { at: 2200, dur: 700, fmt: (v) => `${Math.round(v)}/6`, ease: (t) => t })
    tl.fadeUp(r.panel, 2300, 500)
    tl.fadeUp(r.arch, 2700, 500)
    tl.fadeIn(r.note, 3100, 400)
  },
}

/* --------------------------------------------------------------- 11 · E4 */
const e4 = {
  build(sec) {
    const s = stage(sec, { x: 100, y: 210, w: 1720, h: 830 })
    const X = (n) => 100 + n * 188
    const Y = linScale(0, 500, 600, 60)
    const grid = g(s)
    for (let v = 0; v <= 500; v += 100) {
      line(grid, 120, Y(v), 1110, Y(v), v === 0 ? 'axis' : 'grid')
      text(grid, 104, Y(v) + 10, String(v), 't-xs c-slate', { 'text-anchor': 'end' })
    }
    text(grid, 104, 26, 'ms', 't-xs c-slate', { 'text-anchor': 'end' })
    const ns = [1, 2, 5]
    const xl = g(s)
    ns.forEach((n) => text(xl, X(n), 650, `${n} M`, 't-m c-ink b', { 'text-anchor': 'middle' }))
    text(xl, 615, 700, 'eventos na massa · escala linear', 't-xs c-slate', { 'text-anchor': 'middle' })
    const P = ns.map((n) => F.e4w[n])
    const gaps = P.map((p, i) => line(s, X(ns[i]), Y(p.pg) + 16, X(ns[i]), Y(p.cs) - 16, 'ln sig w3 dash'))
    const segPg = [0, 1].map((i) => path(s, `M${X(ns[i])} ${Y(P[i].pg)} L${X(ns[i + 1])} ${Y(P[i + 1].pg)}`, 'ln pg w4'))
    const segCs = [0, 1].map((i) => path(s, `M${X(ns[i])} ${Y(P[i].cs)} L${X(ns[i + 1])} ${Y(P[i + 1].cs)}`, 'ln cs w4'))
    const ptPg = P.map((p, i) => circle(s, X(ns[i]), Y(p.pg), 13, 'f-pg'))
    const ptCs = P.map((p, i) => diamond(s, X(ns[i]), Y(p.cs), 21, 'f-cs'))
    const labPg = P.map((p, i) => text(s, X(ns[i]) - 22, Y(p.pg) - 22, `${ms(p.pg)} ms`, 't-s c-ink', { 'text-anchor': 'end' }))
    const labCs = text(s, X(5) + 28, Y(P[2].cs) - 14, `${ms(P[2].cs)} ms`, 't-s c-ink')
    const ratios = P.map((p, i) => {
      const mid = (Y(p.pg) + Y(p.cs)) / 2
      return text(s, X(ns[i]) + 18, mid + 12, xr(p.ratio, i === 2 ? 2 : 1), i === 2 ? 't-l c-sig b' : 't-m c-sig b')
    })
    const legend = g(s)
    circle(legend, 132, 768, 12, 'f-pg'); text(legend, 154, 778, 'PostgreSQL · agrega na leitura', 't-s c-ink2')
    diamond(legend, 640, 768, 19, 'f-cs'); text(legend, 662, 778, 'Cassandra · lê o rollup', 't-s c-ink2')
    const win = g(s)
    text(win, 1240, 50, 'Windows + WSL2/Docker · 5 M', 't-s c-slate')
    const winNum = text(s, 1240, 172, xr(F.e4w[5].ratio), 't-num c-ink', { style: 'font-size:116px' })
    text(win, 1240, 224, `${ms(F.e4w[5].pg)} ms × ${ms(F.e4w[5].cs)} ms`, 't-s c-ink2')
    text(win, 1240, 264, `réplica no mesmo volume: ${xr(F.e4w[5].rep[0])}`, 't-xs c-slate')
    line(win, 1240, 310, 1720, 310, 'grid')
    const arch = g(s)
    text(arch, 1240, 366, 'Arch Linux · 5 M', 't-s c-slate')
    text(arch, 1240, 404, 'ambiente separado, mesma massa', 't-xs c-slate')
    const archNum = text(s, 1240, 526, xr(F.e4a.ratio), 't-num c-cs', { style: 'font-size:116px' })
    text(arch, 1240, 578, `${ms(F.e4a.pg)} ms × ${ms(F.e4a.cs)} ms`, 't-s c-ink2')
    const note = g(s)
    text(note, 1240, 680, 'agregação na leitura ×', 't-xs c-slate')
    text(note, 1240, 716, 'pré-agregação na escrita, um nó;', 't-xs c-slate')
    text(note, 1240, 752, 'não compare valores entre ambientes', 't-xs c-slate')
    sec._r = { s, X, Y, P, grid, xl, gaps, segPg, segCs, ptPg, ptCs, labPg, labCs, ratios, legend, win, winNum, arch, archNum, note }
  },
  play(tl, sec) {
    const r = sec._r
    tl.fadeIn([r.grid, r.xl, r.legend], 0, 450)
    const T = [500, 1100, 2300]
    r.ptPg.forEach((p, i) => { tl.pop(p, T[i], 420); tl.fadeIn(r.labPg[i], T[i] + 150, 350) })
    r.ptCs.forEach((p, i) => tl.pop(p, T[i], 420))
    tl.draw(r.segPg[0], 600, 500, 'linear'); tl.draw(r.segCs[0], 600, 500, 'linear')
    tl.draw(r.segPg[1], 1200, 1100, 'linear'); tl.draw(r.segCs[1], 1200, 1100, 'linear')
    r.gaps.forEach((gp, i) => {
      tl.growY(gp, T[i] + 250, 400)
      tl.count(r.ratios[i], r.P[i].ratio, { at: T[i] + 300, dur: 600, from: 1, fmt: (v) => xr(v, i === 2 ? 2 : 1) })
    })
    tl.fadeIn(r.labCs, 2450, 350)
    tl.fadeIn(r.win, 2700, 400)
    tl.count(r.winNum, F.e4w[5].ratio, { at: 2700, dur: 900, from: 1, fmt: (v) => xr(v) })
    tl.fadeIn(r.arch, 3300, 400)
    tl.count(r.archNum, F.e4a.ratio, { at: 3300, dur: 1000, from: 1, fmt: (v) => xr(v) })
    tl.fadeIn(r.note, 4000, 400)
  },
}

/* ------------------------------------------------------------ 12 · E5 e E6 */
const OPS = [['create', 'CREATE'], ['update', 'UPDATE'], ['delete', 'DELETE']]
const e5e6 = {
  build(sec) {
    const s = stage(sec, { x: 100, y: 190, w: 1720, h: 850 })
    const c = F.e5w[5]
    const LX = (v) => Math.max(6, (560 * Math.log10(Math.max(v, 1))) / Math.log10(3000))
    const head5 = text(s, 0, 40, 'E5 · painel · Windows + WSL2/Docker', 't-l c-ink')
    const g5 = g(s)
    ;[1, 10, 100, 1000].forEach((v) => {
      line(g5, LX(v), 96, LX(v), 616, 'grid')
      text(g5, LX(v), 656, v === 1000 ? '1.000 ms' : `${v} ms`, 't-xs c-slate', { 'text-anchor': v === 1 ? 'start' : 'middle' })
    })
    const E5 = [
      ['PostgreSQL agrega na leitura · psql', c.agg, 'f-pg', ms],
      ['Cassandra lê o rollup · Server-Timing', c.cs, 'f-cs', ms],
      ['PostgreSQL lê a view materializada · psql', c.mv, 'f-pg', ms],
      ['REFRESH completo da view · psql', c.refresh, 'f-alert', (v) => int(v)],
    ].map(([lab, v, cls, f], k) => {
      const y = 112 + k * 128
      const lg = g(s)
      text(lg, 0, y, lab, 't-s c-ink2')
      const bar = rect(s, 0, y + 16, LX(v), 34, cls, { rx: 4 })
      const val = text(s, LX(v) + 14, y + 44, `${f(v)} ms`, 't-m c-ink b')
      return { lg, bar, val, v, f }
    })
    const n5 = g(s)
    text(n5, 0, 722, 'psql e Server-Timing medem fronteiras diferentes:', 't-xs c-slate')
    text(n5, 0, 758, 'compare ordens de grandeza.', 't-xs c-slate')
    text(n5, 0, 814, 'A view lê rápido, mas só fica atual após cada REFRESH.', 't-s c-ink2')
    // E6
    const head6 = text(s, 900, 40, 'E6 · 8 clientes · Windows + WSL2/Docker', 't-l c-ink')
    const SX = (v) => (v / 14) * 290
    const groups = [['padrao', 'Configuração padrão', 'PG: fsync a cada commit · CS: commit log a cada 10 s'],
      ['antes_do_fsync', 'Ambos confirmam antes do fsync', 'PG: synchronous_commit = off · CS: padrão']].map(([cfg, title, sub], k) => {
      const w = cfg === 'padrao' ? F.e6w5.def : F.e6w5.off
      const gy = 100 + k * 350
      const hg = g(s)
      text(hg, 900, gy, title, 't-s c-ink b')
      text(hg, 900, gy + 36, sub, 't-xs c-slate')
      const rows = OPS.map(([op, lab], j) => {
        const oy = gy + 70 + j * 90
        const pg = w[op].postgresql, cs = w[op].cassandra
        const pgWin = pg.median_ms < cs.median_ms
        const rg = g(s)
        text(rg, 900, oy + 42, lab, 't-s c-ink')
        const bp = rect(s, 1060, oy, SX(pg.median_ms), 26, 'f-pg', { rx: 3 })
        const bc = rect(s, 1060, oy + 32, SX(cs.median_ms), 26, 'f-cs', { rx: 3 })
        const vp = text(s, 1072 + SX(pg.median_ms), oy + 22, `${fmt(pg.median_ms, 2)} ms · ${int(pg.ops_s)} ops/s`, `t-xs ${pgWin ? 'c-ink b' : 'c-ink2'}`)
        const vc = text(s, 1072 + SX(cs.median_ms), oy + 54, `${fmt(cs.median_ms, 2)} ms · ${int(cs.ops_s)} ops/s`, `t-xs ${pgWin ? 'c-ink2' : 'c-ink b'}`)
        return { rg, bp, bc, vp, vc }
      })
      return { hg, rows }
    })
    const winsOf = (w) => OPS.filter(([op]) => w[op].postgresql.median_ms < w[op].cassandra.median_ms).length
    const aDef = winsOf(F.e6a.def), aOff = winsOf(F.e6a.off)
    const archTxt = `Arch: padrão ${aDef === 0 || aDef === 3 ? (aDef ? 'PG vence as 3' : 'CS vence as 3') : 'misto'}; antes do fsync, ${aOff === 3 ? 'PG vence as 3' : aOff === 0 ? 'CS vence as 3' : 'misto'}`
    const archNote = text(s, 900, 830, archTxt, 't-xs c-slate')
    sec._r = { s, head5, g5, E5, n5, head6, groups, archNote }
  },
  play(tl, sec) {
    const r = sec._r
    tl.fadeIn([r.head5, r.g5], 0, 400)
    r.E5.forEach((b, k) => {
      const at = 300 + k * 330
      tl.fadeIn(b.lg, at, 300)
      tl.growX(b.bar, at + 100, 650)
      tl.fadeIn(b.val, at + 250, 300)
      tl.count(b.val, b.v, { at: at + 100, dur: 650, fmt: (v) => `${b.f(v)} ms` })
    })
    tl.fadeIn(r.n5, 1700, 500)
    tl.fadeIn(r.head6, 1500, 400)
    r.groups.forEach((gr, k) => {
      const t0 = 1700 + k * 1250
      tl.fadeUp(gr.hg, t0, 400, 14)
      gr.rows.forEach((row, j) => {
        const at = t0 + 300 + j * 280
        tl.fadeIn(row.rg, at, 250)
        tl.growX(row.bp, at, 500)
        tl.growX(row.bc, at + 90, 500)
        tl.fadeIn([row.vp, row.vc], at + 450, 300)
      })
    })
    tl.fadeIn(r.archNote, 4300, 500)
  },
}

/* -------------------------------------------------------- 13 · consistência */
const consistencia = {
  build(sec) {
    const s = stage(sec, { x: 100, y: 190, w: 1720, h: 850 })
    const node = (x, y, w, h, title, sub, cls = 'box') => {
      const ng = g(s)
      const rc = rect(ng, x, y, w, h, cls, { rx: 10 })
      text(ng, x + 22, y + 50, title, 't-m c-ink b')
      text(ng, x + 22, y + 92, sub, 't-xs c-slate')
      return { ng, rc, cx: x + w / 2, cy: y + h / 2, x, w }
    }
    const bolt = (x, y) => path(s, `M${x + 6} ${y} L${x - 8} ${y + 34} L${x + 4} ${y + 34} L${x - 6} ${y + 70}`, 'ln alert w4 round')
    // versão histórica
    const hA = g(s)
    text(hA, 0, 36, 'Versão histórica', 't-l c-ink')
    text(hA, 330, 36, '· campanhas E1–E6', 't-s c-slate')
    const A = [['LWT · pending', 'reserva o UUID'], ['batch', 'projeções Q1–Q3'], ['LWT · active', 'evento visível'], ['contador +1', 'painel do dia']]
      .map(([t, sb], i) => node(i * 330, 70, 270, 120, t, sb, i === 3 ? 'box dim' : 'box cs'))
    const arrA = [0, 1, 2].map((i) => path(s, `M${i * 330 + 270} 130 L${i * 330 + 330} 130`, 'ln slate w3'))
    const boltA = bolt(960, 95)
    const xA = [path(s, 'M1010 90 L1240 170', 'ln alert w4'), path(s, 'M1240 90 L1010 170', 'ln alert w4')]
    const panel = g(s)
    rect(panel, 1330, 50, 390, 170, 'box alert thick', { rx: 12 })
    text(panel, 1354, 92, 'exemplo · painel do dia', 't-xs c-slate')
    const count = text(s, 1354, 190, '41', 't-num c-alert', { style: 'font-size:96px' })
    text(panel, 1484, 146, 'verdade: 42', 't-s c-ink2')
    const minus = text(s, 1484, 190, '−1 em silêncio', 't-s c-alert b')
    const d = F.bulk.drifts
    const w3 = d.find((x) => x.env === 'windows' && x.events < 3.5e6), w4 = d.find((x) => x.env === 'windows' && x.events > 3.5e6), a5 = d.find((x) => x.env === 'arch')
    const obs = text(s, 0, 290, `Observado: ${w3.delta_events} eventos a menos em 3 M e ${w4.delta_events} em 4 M (Windows), ${a5.delta_events} em 5 M (Arch); reconciliados antes de medir`, 't-xs c-ink2')
    // versão final
    const hB = g(s)
    text(hB, 0, 386, 'Versão final', 't-l c-ink')
    text(hB, 250, 386, '· schema 003: intenção durável antes do contador', 't-s c-slate')
    const B = [['intenção', 'gravada antes', 'box sig'], ['LWT · active', 'única contagem', 'box cs'], ['intenção fica', 'evidência durável', 'box sig thick'],
      ['painel → 503', 'falha fechada', 'box alert'], ['reconciliação', 'contador = 42 ✓', 'box ok thick']]
      .map(([t, sb, cls], i) => node(i * 340, 420, 300, 120, t, sb, cls))
    const arrB = [0, 1, 2, 3].map((i) => path(s, `M${i * 340 + 300} 480 L${i * 340 + 340} 480`, i === 1 ? 'ln alert w3 dash' : 'ln slate w3'))
    const boltB = bolt(660, 445)
    const normal = text(s, 0, 600, 'Sem falha: +1 no contador e a intenção é removida.', 't-xs c-ink2')
    const mono = text(s, 0, 642, 'rollup_pending_by_day · reconcile_rollup.py --apply', 't-mono c-slate')
    const cost = text(s, 0, 742, 'Custo da garantia: CREATE passa de 2 para 4 LWT (Paxos); o painel faz +1 leitura por dia', 't-m c-ink')
    const create = ensaio.linhas.find(row => row.operacao === 'CREATE')
    const status = el('text', { x: 0, y: 800, class: 't-s c-ink2' }, s)
    status.appendChild(el('tspan', { text: 'Ensaio isolado · 8 clientes · ' }))
    status.appendChild(el('tspan', { class: 'c-ok b', text: `CREATE: ${fmt(create.sem_ms, 2)} → ${fmt(create.com_ms, 2)} ms com proteção (mediana) · 24/24 painéis OK no teste misto` }))
    sec._r = { s, hA, A, arrA, boltA, xA, panel, count, minus, obs, hB, B, arrB, boltB, normal, mono, cost, status }
  },
  play(tl, sec) {
    const r = sec._r
    const s = r.s
    tl.fadeIn(r.hA, 0, 400)
    tl.stagger(r.A.map((n) => n.ng), (e, at) => tl.fadeUp(e, at, 450, 16), { at: 100, step: 120 })
    tl.draw(r.arrA, 500, 300)
    const hop = (a, b, at, cls = 'p-sig') => tl.travel(tl.spawn(s, 'path', { d: `M${a} ${b[0]} L${b[1]} ${b[0]}`, class: 'route' }), { at, dur: 380, cls, r: 12, ease: 'linear' })
    tl.ring(s, r.A[0].cx, 130, { at: 700, r: 60, cls: 'ring-cs' })
    hop(r.A[0].cx, [130, r.A[1].cx], 800)
    tl.ring(s, r.A[1].cx, 130, { at: 1180, r: 60, cls: 'ring-cs' })
    hop(r.A[1].cx, [130, r.A[2].cx], 1300)
    tl.ring(s, r.A[2].cx, 130, { at: 1680, r: 60, cls: 'ring-cs' })
    hop(r.A[2].cx, [130, 950], 1800, 'p-alert')
    tl.pop(r.boltA, 2150, 400)
    tl.ring(s, 960, 130, { at: 2150, r: 50, cls: 'ring-alert' })
    tl.draw(r.xA, 2350, 300)
    tl.fadeIn(r.panel, 2350, 400)
    tl.count(r.count, 41, { at: 2400, dur: 400, from: 42, fmt: (v) => String(Math.round(v)) })
    tl.pop(r.minus, 2750, 400)
    tl.fadeIn(r.obs, 2900, 500)
    // versão final
    tl.fadeIn(r.hB, 3100, 400)
    tl.stagger(r.B.map((n) => n.ng), (e, at) => tl.fadeUp(e, at, 450, 16), { at: 3150, step: 110 })
    tl.draw(r.arrB, 3600, 300)
    tl.ring(s, r.B[0].cx, 480, { at: 3750, r: 60 })
    hop(r.B[0].cx, [480, r.B[1].cx], 3850)
    tl.ring(s, r.B[1].cx, 480, { at: 4230, r: 60, cls: 'ring-cs' })
    hop(r.B[1].cx, [480, 650], 4330, 'p-alert')
    tl.pop(r.boltB, 4550, 400)
    tl.ring(s, 660, 480, { at: 4550, r: 50, cls: 'ring-alert' })
    tl.pulse(r.B[2].rc, 4750, 700, 1.06)
    tl.ring(s, r.B[2].cx, 480, { at: 4750, r: 90 })
    tl.ring(s, r.B[3].cx, 480, { at: 5150, r: 90, cls: 'ring-alert' })
    tl.ring(s, r.B[4].cx, 480, { at: 5550, r: 90, cls: 'ring-cs' })
    tl.fadeIn([r.normal, r.mono], 5600, 400)
    tl.fadeUp(r.cost, 5800, 500)
    tl.fadeUp(r.status, 6000, 500)
  },
}

/* ----------------------------------------------------------- 14 · demonstração */
const shots = import.meta.glob('../../assets/capturas/visao-geral*.png', { eager: true, query: '?url', import: 'default' })
const shotUrl = (name) => Object.entries(shots).find(([p]) => p.endsWith(`/${name}.png`))?.[1]
// regiões da captura (coordenadas da imagem de 1600 × 900), na ordem da lista
const SPOTS = [[282, 145, 1290, 86], [1262, 72, 308, 52], [16, 150, 218, 40], [16, 228, 218, 40], [16, 271, 218, 40]]
const demo = {
  build(sec) {
    const wrap = $(sec, '.shot-wrap')
    const cur = shotUrl('visao-geral')
    const old = !cur && shotUrl('visao-geral-2m')
    const url = cur || old
    if (url) {
      wrap.insertAdjacentHTML('afterbegin', `<img src="${url}" alt="Captura do dashboard CyberGuard, tela Visão geral">`)
      const cap = $(sec, '.shot-cap')
      cap.innerHTML = cur ? '<span class="tag">captura · 03/12</span> 5.000.000 de eventos conferidos em cada banco'
        : '<span class="tag">captura anterior</span> massa de 2 M, 23/11 · não mostra os números de 5 M'
    } else {
      wrap.insertAdjacentHTML('afterbegin', '<div class="shot-missing">Captura pendente: gere com npm run capture e reconstrua.</div>')
    }
    const ov = el('svg', { class: 'overlay', viewBox: '0 0 1600 900', width: 1380, height: 776, preserveAspectRatio: 'xMinYMin slice' }, null)
    wrap.appendChild(ov)
    const hl = SPOTS.map(([x, y, w, h], k) => {
      const hg = g(ov)
      const rc = rect(hg, x, y, w, h, 'box sig thick spot', { rx: 10, style: 'fill: rgba(231,180,90,0.10); stroke-width: 4' })
      const bx = k < 2 ? x + w - 4 : x + w + 30
      const by = k < 2 ? y - 4 : y + h / 2
      const bc = circle(hg, bx, by, 26, 'f-sig')
      text(hg, bx, by + 12, String(k + 1), 't-l c-dark b', { 'text-anchor': 'middle', style: 'font-size:34px' })
      return { hg, rc, bc }
    })
    sec._r = { wrap, hl }
  },
  play(tl, sec) {
    const r = sec._r
    tl.add(r.wrap, [{ opacity: 0, scale: 0.94, translate: '0 40px' }, { opacity: 1, scale: 1, translate: '0 0' }], { at: 0, dur: 900 })
    tl.fadeIn($(sec, '.shot-cap'), 700, 500)
    const steps = $$(sec, '.demo-steps a')
    r.hl.forEach((h, k) => {
      const at = 1100 + k * 650
      tl.draw(h.rc, at, 550)
      tl.fadeIn(h.rc, at, 200)
      tl.pop(h.bc, at + 350, 400)
      tl.fadeIn(h.hg.querySelector('text'), at + 450, 300)
      tl.slideIn(steps[k], at, 500, 40)
    })
    tl.fadeIn($(sec, '.demo-url'), 4300, 500)
  },
}

/* -------------------------------------------------------------- 15 · conclusão */
function e6range(w, winner) {
  const r = OPS.map(([op]) => {
    const pg = w[op].postgresql.median_ms, cs = w[op].cassandra.median_ms
    return { win: pg < cs ? 'pg' : 'cs', k: pg < cs ? cs / pg : pg / cs }
  })
  if (!r.every((x) => x.win === winner)) return null
  return { min: Math.min(...r.map((x) => x.k)), max: Math.max(...r.map((x) => x.k)) }
}
const LIMITS = ['um nó Cassandra', 'recursos assimétricos', 'cache quente', 'massa sintética', 'réguas de medição distintas', 'versão histórica medida']
const conclusao = {
  build(sec) {
    const s = stage(sec, { x: 100, y: 190, w: 1720, h: 850 })
    const C = 860
    const K = 760 / Math.log10(F.e4a.ratio)
    const L = (v) => Math.max(6, K * Math.log10(v))
    const hd = g(s)
    const tl_ = el('text', { x: C - 30, y: 40, class: 't-l c-ink', 'text-anchor': 'end' }, hd)
    tl_.appendChild(el('tspan', { text: 'PostgreSQL mais rápido ' }))
    tl_.appendChild(el('tspan', { class: 'c-pg', text: '●' }))
    const tr_ = el('text', { x: C + 30, y: 40, class: 't-l c-ink' }, hd)
    tr_.appendChild(el('tspan', { class: 'c-cs', text: '◆' }))
    tr_.appendChild(el('tspan', { text: ' Cassandra mais rápido' }))
    const axis = path(s, `M${C} 62 L${C} 410`, 'ln ink w3')
    const d6 = e6range(F.e6w5.def, 'cs'), o6 = e6range(F.e6w5.off, 'pg')
    const ROWS = [
      ['pg', 'Buscas por chave e páginas · E1–E3', F.readsW5.min, F.readsW5.max],
      ['cs', 'Painel de 7 dias · E4 (Windows)', F.e4w[5].ratio, F.e4w[5].ratio],
      ['cs', 'Painel de 7 dias · E4 (Arch)', F.e4a.ratio, F.e4a.ratio],
      ['cs', 'Escritas no padrão · E6', d6?.min, d6?.max],
      ['pg', 'Escritas antes do fsync · E6', o6?.min, o6?.max],
    ].filter((r_) => r_[2] != null)
    const rows = ROWS.map(([side, lab, mn, mx], i) => {
      const y = 100 + i * 74
      const len = L(mx)
      const bar = rect(s, side === 'pg' ? C - len : C, y - 22, len, 44, side === 'pg' ? 'f-pg' : 'f-cs', { rx: 4 })
      const label = text(s, side === 'pg' ? C + 24 : C - 24, y + 10, lab, 't-s c-ink2', { 'text-anchor': side === 'pg' ? 'start' : 'end' })
      const vtxt = mn === mx ? xr(mx) : `${xr(mn)} a ${xr(mx)}`
      const inside = len > 320
      let vx, anchor, cls
      if (side === 'pg') { vx = C - len - 16; anchor = 'end'; cls = 't-m c-ink b' } else if (inside) { vx = C + len - 16; anchor = 'end'; cls = 't-m c-dark b' } else { vx = C + len + 16; anchor = 'start'; cls = 't-m c-ink b' }
      const val = text(s, vx, y + 12, vtxt, cls, { 'text-anchor': anchor })
      return { side, bar, label, val, mx, single: mn === mx }
    })
    const scaleNote = text(s, C, 456, 'razão entre medianas · escala logarítmica · Windows + WSL2/Docker, 5 M, salvo indicação', 't-xs c-slate', { 'text-anchor': 'middle' })
    const st = [[0, 'Modelagem', 'a vantagem do E4 vem da pré-agregação na escrita;', 'nas buscas, a B-tree entrega a página em uma consulta'],
      [900, 'Durabilidade e consistência', 'padrão do Cassandra: commit log a cada 10 s;', 'o contador protegido custa 2 LWT a mais']].map(([x, t, a, b]) => {
      const sg = g(s)
      text(sg, x, 530, t, 't-l c-sig')
      text(sg, x, 574, a, 't-s c-ink2')
      text(sg, x, 614, b, 't-s c-ink2')
      return sg
    })
    const limLab = text(s, 0, 680, 'Limitações', 't-s c-slate')
    const chips = []
    let cx = 0, cy = 700
    for (const t of LIMITS) {
      const w = Math.round(t.length * 15.4 + 48)
      if (cx + w > 1720) { cx = 0; cy += 60 }
      const cg = g(s)
      rect(cg, cx, cy, w, 48, 'box alert', { rx: 24 })
      text(cg, cx + 24, cy + 34, t, 't-xs c-ink')
      chips.push(cg)
      cx += w + 14
    }
    sec._r = { s, hd, axis, rows, scaleNote, st, limLab, chips }
  },
  play(tl, sec) {
    const r = sec._r
    tl.fadeIn(r.hd, 0, 400)
    tl.draw(r.axis, 100, 400)
    r.rows.forEach((row, i) => {
      const at = 400 + i * 320
      tl.growX(row.bar, at, 700, row.side === 'pg' ? 'right' : 'left')
      tl.fadeIn(row.label, at + 150, 300)
      tl.fadeIn(row.val, at + 450, 300)
      if (row.single) tl.count(row.val, row.mx, { at: at, dur: 700, from: 1, fmt: (v) => xr(v) })
    })
    tl.fadeIn(r.scaleNote, 2000, 400)
    tl.stagger(r.st, (e, at) => tl.fadeUp(e, at, 500), { at: 2300, step: 300 })
    tl.fadeIn(r.limLab, 2900, 300)
    tl.stagger(r.chips, (e, at) => tl.pop(e, at, 400, 0.6), { at: 3000, step: 120 })
  },
}

export default { e1e3, e4, e5e6, consistencia, demo, conclusao }
