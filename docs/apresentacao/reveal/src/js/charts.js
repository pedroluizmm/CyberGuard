// Componentes gráficos SVG reutilizáveis, desenhados a partir dos dados medidos.
// Convenções (docs/IDENTIDADE.md): PostgreSQL = violeta + círculo; Cassandra = teal + losango.
// Linhas de grade sólidas e recessivas; rótulos seletivos; escala log sempre anunciada no eixo.
import { F, W, A, H, N1, data, pointAt, variation, M1, M2, M5, readIds } from './facts.js'
import { fmt, int, ms, x as xf } from './format.js'

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const frag = (idx, cls = '') => (idx == null ? '' : ` class="fragment ${cls}" data-fragment-index="${idx}"`)

/* ---------- escalas ---------- */
const lin = (d0, d1, r0, r1) => (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0)
const log = (d0, d1, r0, r1) => {
  const a = Math.log10(d0), b = Math.log10(d1)
  return (v) => r0 + ((Math.log10(v) - a) / (b - a)) * (r1 - r0)
}
const logTicks = (d0, d1) => {
  const out = []
  for (let e = Math.floor(Math.log10(d0)); e <= Math.ceil(Math.log10(d1)); e++) {
    for (const m of [1, 2, 5]) { const v = m * 10 ** e; if (v >= d0 * 0.999 && v <= d1 * 1.001) out.push(v) }
  }
  return out
}

/* ---------- marcas ---------- */
const circle = (cx, cy, r, cls, title) => `<circle cx="${cx}" cy="${cy}" r="${r}" class="${cls}${cls.startsWith("f-") ? " ring" : ""}">${title ? `<title>${esc(title)}</title>` : ''}</circle>`
const diamond = (cx, cy, r, cls, title) => {
  const k = r * 1.25
  return `<path d="M${cx} ${cy - k}L${cx + k} ${cy}L${cx} ${cy + k}L${cx - k} ${cy}Z" class="${cls}${cls.startsWith("f-") ? " ring" : ""}">${title ? `<title>${esc(title)}</title>` : ''}</path>`
}
const mark = (src, cx, cy, r, title, hollow = false) =>
  src === 'pg' ? circle(cx, cy, r, hollow ? 'hollow-pg' : 'f-pg', title) : diamond(cx, cy, r, hollow ? 'hollow-cs' : 'f-cs', title)
const svgOpen = (w, h, label) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}">`

function logAxis(sx, d0, d1, y0, y1, yAxis, label) {
  let s = ''
  // décadas estreitas: rotular só as potências de 10 (as linhas de grade continuam todas)
  const decadeOnly = Math.abs(sx(10) - sx(1)) < 260
  const isPow10 = (t) => Math.abs(Math.log10(t) - Math.round(Math.log10(t))) < 1e-9
  for (const t of logTicks(d0, d1)) {
    const px = sx(t)
    s += `<line x1="${px}" x2="${px}" y1="${y0}" y2="${y1}" class="grid"/>`
    if (!decadeOnly || isPow10(t)) s += `<text x="${px}" y="${yAxis}" text-anchor="middle" class="tick-label">${fmt(t, t < 1 ? 1 : 0)}</text>`
  }
  s += `<text x="${sx(d1)}" y="${yAxis + 34}" text-anchor="end" class="axis-label">${esc(label)}</text>`
  return s
}

/* =====================================================================
 * 1. Painel 7 dias, campanha Windows: 1 M → 2 M → 5 M (linear)
 * ===================================================================== */
export function e4Scale(el) {
  const w = 1060, h = 620, L = 110, R = 1000, T = 60, B = 520
  const sx = lin(0, 5.4e6, L, R), sy = lin(0, 500, B, T)
  const pts = W.overview_7d.points
  let s = svgOpen(w, h, 'Painel de 7 dias, mediana HTTP por volume, campanha Windows')
  for (const v of [0, 100, 200, 300, 400, 500]) {
    s += `<line x1="${L}" x2="${R}" y1="${sy(v)}" y2="${sy(v)}" class="${v ? 'grid' : 'baseline'}"/>`
    s += `<text x="${L - 18}" y="${sy(v) + 7}" text-anchor="end" class="tick-label">${v}</text>`
  }
  s += `<text x="${L - 18}" y="${T - 28}" text-anchor="end" class="axis-label">ms</text>`
  for (const p of pts) {
    s += `<text x="${sx(p.n)}" y="${B + 40}" text-anchor="middle" class="tick-label">${fmt(p.n / 1e6, 0)} M</text>`
    s += `<text x="${sx(p.n)}" y="${B + 68}" text-anchor="middle" class="axis-label">${int(p.covered)} ev.</text>`
  }
  s += `<text x="${R}" y="${B + 100}" text-anchor="end" class="axis-label">eventos lógicos na massa · eventos na janela de 7 dias · escala linear</text>`
  const path = (k) => pts.map((p, i) => `${i ? 'L' : 'M'}${sx(p.n)} ${sy(p[k].median)}`).join('')
  // Cassandra
  s += `<g${frag(1, 'draw')}><path d="${path('cs')}" class="s-cs line" pathLength="1"/></g>`
  s += `<g${frag(1)}>`
  for (const p of pts) s += mark('cs', sx(p.n), sy(p.cs.median), 9, `Cassandra ${fmt(p.n / 1e6, 0)} M: ${ms(p.cs.median)} ms (p25–p75 ${ms(p.cs.p25)}–${ms(p.cs.p75)})`)
  const lc = pts.at(-1)
  s += `<text x="${sx(lc.n) + 22}" y="${sy(lc.cs.median) + 8}" class="val">${ms(lc.cs.median)} ms</text></g>`
  // PostgreSQL
  s += `<g${frag(2, 'draw')}><path d="${path('pg')}" class="s-pg line" pathLength="1"/></g>`
  s += `<g${frag(2)}>`
  for (const p of pts) {
    s += `<line x1="${sx(p.n)}" x2="${sx(p.n)}" y1="${sy(p.pg.p25)}" y2="${sy(p.pg.p75)}" stroke="var(--pg)" stroke-width="2" opacity="0.7"/>`
    s += mark('pg', sx(p.n), sy(p.pg.median), 9, `PostgreSQL ${fmt(p.n / 1e6, 0)} M: ${ms(p.pg.median)} ms (p25–p75 ${ms(p.pg.p25)}–${ms(p.pg.p75)})`)
    s += `<text x="${sx(p.n) - 18}" y="${sy(p.pg.median) - 18}" text-anchor="end" class="val">${ms(p.pg.median)}</text>`
  }
  s += `</g>`
  // razões
  s += `<g${frag(3)}>`
  for (const p of pts.slice(0, -1)) s += `<text x="${sx(p.n)}" y="${sy(p.pg.median) + 54}" text-anchor="middle" class="ann-signal">CS ${xf(p.ratio, 1)}</text>`
  s += `</g>`
  const z = pts.at(-1)
  s += `<g${frag(4)}><line x1="${sx(z.n) - 120}" x2="${sx(z.n) - 120}" y1="${sy(z.pg.median) + 30}" y2="${sy(z.cs.median) - 26}" class="leader"/>`
  s += `<text x="${sx(z.n) - 136}" y="${(sy(z.pg.median) + sy(z.cs.median)) / 2 + 2}" text-anchor="end" class="val-hero">${xf(z.ratio, 2)}</text>`
  s += `<text x="${sx(z.n) - 136}" y="${(sy(z.pg.median) + sy(z.cs.median)) / 2 + 38}" text-anchor="end" class="ann">Cassandra mais rápido em 5 M</text></g>`
  el.innerHTML = s + '</svg>'
}

/* =====================================================================
 * 2. Dumbbell de leituras por chave/página (log)
 * ===================================================================== */
export function readsDumbbell(el, { campaign = 'windows', n = M5, compact = false } = {}) {
  const ops = campaign === 'windows' ? W : A
  const rows = readIds.map((id) => ({ op: ops[id], p: pointAt(ops[id], n) }))
  const rowH = compact ? 50 : 74, labelW = compact ? 360 : 440, w = compact ? 900 : 1160
  const L = labelW, R = w - (compact ? 150 : 190), T = 20, h = T + rows.length * rowH + 80
  const d0 = compact ? 0.3 : 1, d1 = compact ? 50 : 200
  const sx = log(d0, d1, L, R)
  let s = svgOpen(w, h, `Leituras por chave e páginas, campanha ${campaign}, mediana HTTP`)
  s += logAxis(sx, d0, d1, T - 6, T + rows.length * rowH, T + rows.length * rowH + 30, 'ms · escala logarítmica')
  rows.forEach(({ op, p }, i) => {
    const cy = T + i * rowH + rowH / 2
    s += `<text x="${L - 24}" y="${cy + 8}" text-anchor="end" class="cat-label"${compact ? ' style="font-size:20px"' : ''}>${esc(op.label)}</text>`
    s += `<line x1="${sx(p.pg.median)}" x2="${sx(p.cs.median)}" y1="${cy}" y2="${cy}" class="connector"/>`
    for (const [k, src] of [['pg', 'pg'], ['cs', 'cs']]) {
      s += `<line x1="${sx(p[k].p25)}" x2="${sx(p[k].p75)}" y1="${cy + (src === 'pg' ? -13 : 13)}" y2="${cy + (src === 'pg' ? -13 : 13)}" stroke="var(--${src})" stroke-width="3" opacity="0.75"/>`
    }
    s += mark('pg', sx(p.pg.median), cy, compact ? 7 : 9, `PostgreSQL ${ms(p.pg.median)} ms [${ms(p.pg.p25)}–${ms(p.pg.p75)}]`)
    s += mark('cs', sx(p.cs.median), cy, compact ? 7 : 9, `Cassandra ${ms(p.cs.median)} ms [${ms(p.cs.p25)}–${ms(p.cs.p75)}]`)
    const who = p.faster === 'postgresql' ? 'PG' : 'CS'
    s += `<text x="${w}" y="${cy + 8}" text-anchor="end" class="val"${compact ? ' style="font-size:20px"' : ''}>${who} ${xf(p.ratio, 2)}${p.iqr_separated ? '' : '*'}</text>`
  })
  el.innerHTML = s + '</svg>'
}

/* =====================================================================
 * 3. Distribuição das 30 medições (strip + IQR), escala log
 * ===================================================================== */
export function strip(el, { key, title, d0 = 2, d1 = 800 } = {}) {
  const raw = data.raw[key]
  const w = 1180, L = 250, R = 1120, rowH = 96, T = 14
  const h = T + rowH * 2 + 70
  const sx = log(d0, d1, L, R)
  let s = svgOpen(w, h, title)
  s += logAxis(sx, d0, d1, T, T + rowH * 2, T + rowH * 2 + 30, 'mediana HTTP por requisição · ms · escala logarítmica')
  ;[['postgresql', 'pg', 'PostgreSQL'], ['cassandra', 'cs', 'Cassandra']].forEach(([src, k, name], i) => {
    const cy = T + i * rowH + rowH / 2
    const st = raw[src].stats_http
    s += `<text x="${L - 24}" y="${cy + 8}" text-anchor="end" class="cat-label">${name}</text>`
    s += `<rect x="${sx(st.p25)}" y="${cy - 30}" width="${Math.max(2, sx(st.p75) - sx(st.p25))}" height="60" class="iqr-${k}"/>`
    raw[src].http.forEach((v, j) => {
      const jitter = ((j * 37) % 11) / 10 - 0.5
      s += `<circle cx="${sx(v)}" cy="${cy + jitter * 40}" r="5" class="dot-${k}"><title>${name}, medição ${j + 1}: ${ms(v)} ms</title></circle>`
    })
    s += `<line x1="${sx(st.median)}" x2="${sx(st.median)}" y1="${cy - 38}" y2="${cy + 38}" stroke="var(--ink)" class="med"/>`
    s += `<text x="${sx(st.median)}" y="${cy - 46}" text-anchor="middle" class="val">${ms(st.median)}</text>`
  })
  el.innerHTML = s + '</svg>'
}

/* =====================================================================
 * 4. E5: controle com view materializada (dot plot log)
 * ===================================================================== */
export function e5Dots(el, { campaign = 'windows' } = {}) {
  const c = campaign === 'windows' ? F.e5w[5] : F.e5a
  const rows = [
    ['pg', 'PostgreSQL · agregação na leitura', c.agg, 'psql \\timing'],
    ['pg', 'PostgreSQL · leitura da view materializada', c.mv, 'psql \\timing'],
    ['pg', 'PostgreSQL · REFRESH completo da view', c.refresh, 'psql \\timing'],
    ['cs', 'Cassandra · leitura do rollup', c.cs, 'Server-Timing (banco)'],
  ]
  const w = 1140, L = 560, R = 1060, rowH = 82, T = 16, h = T + rows.length * rowH + 80
  const sx = log(0.5, 5000, L, R)
  let s = svgOpen(w, h, 'Controle E5, painel de 7 dias, 5 M')
  s += logAxis(sx, 0.5, 5000, T, T + rows.length * rowH, T + rows.length * rowH + 30, 'mediana · ms · escala logarítmica')
  rows.forEach(([k, label, v, bound], i) => {
    const cy = T + i * rowH + rowH / 2
    const idx = i === 0 ? null : i
    s += `<g${frag(idx)}>`
    s += `<text x="${L - 24}" y="${cy + 2}" text-anchor="end" class="cat-label">${label}</text>`
    s += `<text x="${L - 24}" y="${cy + 30}" text-anchor="end" class="axis-label">${bound}</text>`
    s += `<line x1="${sx(0.5)}" x2="${sx(v)}" y1="${cy}" y2="${cy}" stroke="var(--${k})" stroke-width="2" opacity="0.45"/>`
    s += mark(k, sx(v), cy, 10, `${label}: ${ms(v)} ms`)
    s += `<text x="${sx(v) + 22}" y="${cy + 8}" class="val">${ms(v)} ms</text></g>`
  })
  el.innerHTML = s + '</svg>'
}

/* =====================================================================
 * 5. E6: escritas concorrentes (dumbbell linear)
 * ===================================================================== */
export function e6Writes(el, { campaign = 'windows' } = {}) {
  const src = campaign === 'windows' ? F.e6w5 : F.e6a
  const groups = [['def', 'Padrão: PG com fsync por commit · CS commitlog periódico (10 s)'], ['off', 'Ambos confirmam antes do fsync (PG synchronous_commit=off)']]
  const ops = [['create', 'CREATE'], ['update', 'UPDATE'], ['delete', 'DELETE']]
  const w = 1180, L = 200, R = 1000, rowH = 58, gapH = 72, T = 10
  const max = campaign === 'windows' ? 15 : 5
  const sx = lin(0, max, L, R)
  const h = T + 2 * (gapH + ops.length * rowH) + 70
  let s = svgOpen(w, h, `E6 escritas, campanha ${campaign}, 5 M`)
  const yEnd = T + 2 * (gapH + ops.length * rowH)
  for (let v = 0; v <= max; v += campaign === 'windows' ? 5 : 1) {
    s += `<line x1="${sx(v)}" x2="${sx(v)}" y1="${T}" y2="${yEnd}" class="${v ? 'grid' : 'baseline'}"/>`
    s += `<text x="${sx(v)}" y="${yEnd + 30}" text-anchor="middle" class="tick-label">${v}</text>`
  }
  s += `<text x="${R}" y="${yEnd + 62}" text-anchor="end" class="axis-label">mediana de latência por operação · ms · escala linear</text>`
  s += `<text x="${w}" y="${T + 28}" text-anchor="end" class="axis-label">ops/s PG · CS</text>`
  let y = T
  groups.forEach(([cfg, title], gi) => {
    const run = src[cfg]
    s += `<g${frag(gi === 0 ? null : 1)}>`
    s += `<text x="0" y="${y + 44}" class="ann" style="font-size:22px;fill:var(--ink)">${esc(title)}</text>`
    y += gapH
    ops.forEach(([k, label]) => {
      const cy = y + rowH / 2
      const pg = run[k].postgresql.median_ms, cs = run[k].cassandra.median_ms
      s += `<text x="${L - 24}" y="${cy + 8}" text-anchor="end" class="cat-label">${label}</text>`
      s += `<line x1="${sx(pg)}" x2="${sx(cs)}" y1="${cy}" y2="${cy}" class="connector"/>`
      s += mark('pg', sx(pg), cy, 9, `PostgreSQL ${label}: ${ms(pg)} ms · ${int(run[k].postgresql.ops_s)} ops/s`)
      s += mark('cs', sx(cs), cy, 9, `Cassandra ${label}: ${ms(cs)} ms · ${int(run[k].cassandra.ops_s)} ops/s`)
      const lo = Math.min(pg, cs)
      s += `<text x="${sx(lo) - 20}" y="${cy + 8}" text-anchor="end" class="val" style="font-size:20px">${pg < cs ? 'PG' : 'CS'} ${ms(lo)}</text>`
      s += `<text x="${w}" y="${cy + 8}" text-anchor="end" class="val" style="font-size:20px">${int(run[k].postgresql.ops_s)} · ${int(run[k].cassandra.ops_s)}</text>`
      y += rowH
    })
    s += `</g>`
  })
  el.innerHTML = s + '</svg>'
}

/* E6 compacto (slide de síntese E5 + E6): dumbbell linear + colunas de mediana e ops/s */
export function e6Compact(el, { campaign = 'windows' } = {}) {
  const src = campaign === 'windows' ? F.e6w5 : F.e6a
  const groups = [['def', 'Padrão: PG fsync por commit · CS commitlog a cada 10 s'], ['off', 'Ambos confirmam antes do fsync']]
  const ops = [['create', 'CREATE'], ['update', 'UPDATE'], ['delete', 'DELETE']]
  const w = 840, L = 130, R = 450, rowH = 54, gapH = 64, T = 4, cMed = 636, cOps = 840
  const max = campaign === 'windows' ? 15 : 5
  const sx = lin(0, max, L, R)
  const yEnd = T + 2 * (gapH + ops.length * rowH)
  const h = yEnd + 70
  let s = svgOpen(w, h, `E6 escritas, campanha ${campaign}, 5 M`)
  for (let v = 0; v <= max; v += campaign === 'windows' ? 5 : 1) {
    s += `<line x1="${sx(v)}" x2="${sx(v)}" y1="${T + 40}" y2="${yEnd}" class="${v ? 'grid' : 'baseline'}"/>`
    s += `<text x="${sx(v)}" y="${yEnd + 28}" text-anchor="middle" class="tick-label">${v}</text>`
  }
  s += `<text x="${R}" y="${yEnd + 60}" text-anchor="end" class="axis-label">mediana por operação · ms</text>`
  s += `<text x="${cMed}" y="${yEnd + 28}" text-anchor="end" class="axis-label">ms PG · CS</text>`
  s += `<text x="${cOps}" y="${yEnd + 28}" text-anchor="end" class="axis-label">ops/s PG · CS</text>`
  let y = T
  groups.forEach(([cfg, title], gi) => {
    const run = src[cfg]
    s += `<g${frag(gi === 0 ? null : 2)}>`
    s += `<text x="0" y="${y + 36}" class="ann" style="font-size:22px;fill:var(--ink)">${esc(title)}</text>`
    y += gapH
    ops.forEach(([k, label]) => {
      const cy = y + rowH / 2
      const pg = run[k].postgresql.median_ms, cs = run[k].cassandra.median_ms
      const win = pg < cs ? 'pg' : 'cs'
      s += `<text x="${L - 22}" y="${cy + 8}" text-anchor="end" class="cat-label">${label}</text>`
      s += `<line x1="${sx(pg)}" x2="${sx(cs)}" y1="${cy}" y2="${cy}" class="connector"/>`
      s += mark('pg', sx(pg), cy, 9, `PostgreSQL ${label}: ${ms(pg)} ms · ${int(run[k].postgresql.ops_s)} ops/s`)
      s += mark('cs', sx(cs), cy, 9, `Cassandra ${label}: ${ms(cs)} ms · ${int(run[k].cassandra.ops_s)} ops/s`)
      const b = (side, txt) => (side === win ? `<tspan style="font-weight:600;fill:var(--ink)">${txt}</tspan>` : txt)
      s += `<text x="${cMed}" y="${cy + 8}" text-anchor="end" class="val" style="font-size:21px;font-weight:400;fill:var(--ink-2)">${b('pg', ms(pg))} · ${b('cs', ms(cs))}</text>`
      s += `<text x="${cOps}" y="${cy + 8}" text-anchor="end" class="val" style="font-size:21px;font-weight:400;fill:var(--ink-2)">${int(run[k].postgresql.ops_s)} · ${int(run[k].cassandra.ops_s)}</text>`
      y += rowH
    })
    s += `</g>`
  })
  el.innerHTML = s + '</svg>'
}

/* =====================================================================
 * 6. N+1: Cassandra antes (sequencial) × depois (concorrência 32), histórico 1 M
 * ===================================================================== */
export function n1Chart(el) {
  const ids = ['q1_device_hot_page', 'q1_device_hot_10pages', 'q1_device_cold_page', 'q2_ip_hot_page', 'q3_alerts_page']
  const w = 1180, L = 440, R = 1000, rowH = 80, T = 10, h = T + ids.length * rowH + 80
  const sx = log(1, 600, L, R)
  let s = svgOpen(w, h, 'Otimização N+1, campanha histórica 1 M')
  s += logAxis(sx, 1, 600, T, T + ids.length * rowH, T + ids.length * rowH + 30, 'mediana HTTP · ms · escala logarítmica')
  ids.forEach((id, i) => {
    const cy = T + i * rowH + rowH / 2
    const before = N1[id].cs.median, after = H[id].cs.median, pg = H[id].pg.median
    s += `<text x="${L - 24}" y="${cy + 8}" text-anchor="end" class="cat-label">${esc(H[id].label)}</text>`
    s += `<line x1="${sx(after)}" x2="${sx(before)}" y1="${cy}" y2="${cy}" class="connector"/>`
    s += diamond(sx(before), cy, 9, 'hollow-cs', `Cassandra sequencial (N+1): ${ms(before)} ms`)
    s += diamond(sx(after), cy, 9, 'f-cs', `Cassandra concorrência 32: ${ms(after)} ms`)
    s += circle(sx(pg), cy, 7, 'f-pg', `PostgreSQL: ${ms(pg)} ms`)
    s += `<text x="${w}" y="${cy + 8}" text-anchor="end" class="val">${xf(before / after, 1)} mais rápido</text>`
  })
  el.innerHTML = s + '</svg>'
}

/* =====================================================================
 * 7. Mistura de cenários do gerador (5 M), série única
 * ===================================================================== */
export function scenarios(el) {
  const names = { login_success: 'Login bem-sucedido', connection_allowed: 'Conexão permitida', campaign: 'Campanhas (20)',
    connection_blocked: 'Conexão bloqueada', alert: 'Alertas de fundo', login_failure: 'Login falho',
    suspicious_access: 'Acesso suspeito', traffic_anomaly: 'Anomalia de tráfego' }
  const rows = Object.entries(data.bulk.profile_5m.by_scenario).sort((a, b) => b[1] - a[1])
  const w = 1000, L = 330, R = 840, rowH = 54, T = 6, h = T + rows.length * rowH + 50
  const sx = lin(0, 1.8e6, L, R)
  let s = svgOpen(w, h, 'Mistura de cenários da massa de 5 M')
  rows.forEach(([k, v], i) => {
    const cy = T + i * rowH + rowH / 2
    s += `<text x="${L - 20}" y="${cy + 8}" text-anchor="end" class="cat-label">${names[k] || k}</text>`
    s += `<rect x="${L}" y="${cy - 14}" width="${sx(v) - L}" height="28" rx="0" fill="${k === 'campaign' ? 'var(--signal)' : 'var(--slate-2)'}"><title>${names[k]}: ${int(v)} eventos</title></rect>`
    s += `<text x="${sx(v) + 14}" y="${cy + 8}" class="val" style="font-size:20px">${int(v)}</text>`
  })
  s += `<line x1="${L}" x2="${L}" y1="${T}" y2="${T + rows.length * rowH}" class="baseline"/>`
  s += `<text x="${R}" y="${h - 8}" text-anchor="end" class="axis-label">eventos lógicos · escala linear</text>`
  el.innerHTML = s + '</svg>'
}

/* =====================================================================
 * 8. Marcos da massa: 1 → 5 M validados; 20 M incompleto
 * ===================================================================== */
export function milestones(el) {
  const b = F.bulk
  const w = 1080, L = 190, R = 1040, h = 400
  const sx = lin(0, 20e6, L, R)
  const lanes = [['pg', 'PostgreSQL', b.pg20, 110], ['cs', 'Cassandra', b.cs20, 230]]
  let s = svgOpen(w, h, 'Marcos da massa de dados')
  for (const v of [0, 5e6, 10e6, 15e6, 20e6]) {
    s += `<line x1="${sx(v)}" x2="${sx(v)}" y1="60" y2="290" class="grid"/>`
    s += `<text x="${sx(v)}" y="322" text-anchor="middle" class="tick-label">${fmt(v / 1e6, 0)} M</text>`
  }
  s += `<text x="${R}" y="356" text-anchor="end" class="axis-label">eventos do dataset carregados · escala linear</text>`
  lanes.forEach(([k, name, ckpt, cy]) => {
    s += `<text x="${L - 24}" y="${cy + 8}" text-anchor="end" class="cat-label">${name}</text>`
    s += `<g${frag(2)}><rect x="${sx(5e6)}" y="${cy - 9}" width="${sx(ckpt) - sx(5e6)}" height="18" fill="none" stroke="var(--slate-2)" stroke-width="2" stroke-dasharray="8 8"/>`
    s += `<text x="${sx(ckpt) - 6}" y="${cy - 22}" text-anchor="end" class="val" style="font-size:20px;fill:var(--slate)">checkpoint ${int(ckpt)}</text></g>`
    s += `<g${frag(1, 'grow-x')}><rect x="${L}" y="${cy - 9}" width="${sx(5e6) - L}" height="18" fill="var(--${k})"/></g>`
    for (const m of [1e6, 2e6, 3e6, 4e6, 5e6]) s += `<g${frag(1)}>${k === 'pg' ? circle(sx(m), cy, 8, 'f-pg', `${fmt(m / 1e6, 0)} M validado 22/22`) : diamond(sx(m), cy, 8, 'f-cs', `${fmt(m / 1e6, 0)} M validado 22/22`)}</g>`
  })
  s += `<g${frag(1)}><text x="${sx(3e6)}" y="40" text-anchor="middle" class="ann-signal">1 · 2 · 3 · 4 · 5 M: 22/22 verificações</text></g>`
  s += `<g${frag(2)}><text x="${sx(12.5e6)}" y="176" text-anchor="middle" class="ann" style="fill:var(--slate)">campanha de 20 M (Arch): incompleta · sem validação conjunta · sem benchmark</text></g>`
  el.innerHTML = s + '</svg>'
}

/* =====================================================================
 * 9. Variação 1 M → 5 M por operação (razão, log), faixa de ruído ±40 %
 * ===================================================================== */
export function variationChart(el) {
  const rows = variation
  const w = 1180, L = 450, R = 1010, rowH = 54, T = 40, h = T + rows.length * rowH + 80
  const sx = log(0.5, 8, L, R)
  let s = svgOpen(w, h, 'Variação da mediana HTTP de 1 M para 5 M, campanha Windows')
  s += `<rect x="${sx(0.6)}" y="${T - 10}" width="${sx(1.4) - sx(0.6)}" height="${rows.length * rowH + 10}" class="band"/>`
  s += `<text x="${(sx(0.6) + sx(1.4)) / 2}" y="${T - 18}" text-anchor="middle" class="axis-label">ruído entre execuções (±40%)</text>`
  for (const t of [0.5, 1, 2, 4, 8]) {
    s += `<line x1="${sx(t)}" x2="${sx(t)}" y1="${T - 10}" y2="${T + rows.length * rowH}" class="${t === 1 ? 'baseline' : 'grid'}"/>`
    s += `<text x="${sx(t)}" y="${T + rows.length * rowH + 30}" text-anchor="middle" class="tick-label">×${fmt(t, t < 1 ? 1 : 0)}</text>`
  }
  s += `<text x="${R}" y="${h - 6}" text-anchor="end" class="axis-label">mediana em 5 M ÷ mediana em 1 M · escala logarítmica</text>`
  rows.forEach((r, i) => {
    const cy = T + i * rowH + rowH / 2
    s += `<text x="${L - 24}" y="${cy + 8}" text-anchor="end" class="cat-label" style="font-size:21px">${esc(r.label)}</text>`
    s += circle(sx(r.pgR), cy - 8, 8, 'f-pg', `PostgreSQL ×${fmt(r.pgR, 2)}`)
    s += diamond(sx(r.csR), cy + 8, 8, 'f-cs', `Cassandra ×${fmt(r.csR, 2)}`)
    if (r.pgR > 1.6) s += `<text x="${sx(r.pgR) + 18}" y="${cy}" class="val" style="font-size:20px">PG ×${fmt(r.pgR, 2)}</text>`
  })
  el.innerHTML = s + '</svg>'
}

/* =====================================================================
 * 10. Pré-agregação: 1,2 milhão de entradas × 2.520 contadores
 * ===================================================================== */
export function panelFields(el) {
  const covered = F.e4w[5].covered
  const cols = 70, rows = 36, n = cols * rows, per = covered / n
  const w = 1680, h = 548, capY = 58 + rows * 11 + 74 // legenda abaixo dos rótulos "dia N"
  let s = svgOpen(w, h, 'Trabalho do painel: agregação na leitura × contadores pré-agregados')
  // PostgreSQL: campo denso
  s += `<g${frag(1)}><text x="0" y="28" class="t-label" style="font-family:var(--font-mono);font-size:19px;fill:var(--slate);letter-spacing:.08em">POSTGRESQL · AGREGA NA LEITURA</text>`
  let dots = ''
  for (let i = 0; i < n; i++) {
    const c = i % cols, r = Math.floor(i / cols)
    dots += `M${4 + c * 11} ${58 + r * 11}h4v4h-4z`
  }
  s += `<path d="${dots}" fill="var(--pg)" opacity="0.8"/>`
  s += `<text x="0" y="${capY}" class="ann">cada quadrado ≈ ${int(Math.round(per))} entradas do índice · ${int(covered)} em 7 dias · Windows, 5 M</text></g>`
  // Cassandra: 7 partições × 360 células
  const x0 = 900
  s += `<g${frag(2)}><text x="${x0}" y="28" style="font-family:var(--font-mono);font-size:19px;fill:var(--slate);letter-spacing:.08em">CASSANDRA · LÊ CONTADORES PRONTOS</text>`
  let cells = ''
  for (let d = 0; d < 7; d++) {
    for (let hr = 0; hr < 24; hr++) for (let k = 0; k < 15; k++) cells += `M${x0 + d * 110 + k * 6} ${58 + hr * 16.5}h4.4v12h-4.4z`
  }
  s += `<path d="${cells}" fill="var(--cs)" opacity="0.85"/>`
  for (let d = 0; d < 7; d++) s += `<text x="${x0 + d * 110 + 42}" y="${58 + 24 * 16.5 + 30}" text-anchor="middle" class="tick-label">dia ${d + 1}</text>`
  s += `<text x="${x0}" y="${capY}" class="ann">7 partições (dias) × 24 h × 15 (categoria × severidade) ≤ 2.520 contadores</text></g>`
  el.innerHTML = s + '</svg>'
}

/* =====================================================================
 * 11. Fluxo de eventos: abertura e encerramento
 * ===================================================================== */
export function stream(el, { annotated = false } = {}) {
  const w = 1680, h = 300
  let seed = 20261109
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648)
  let s = svgOpen(w, h, annotated ? 'Os mesmos eventos, duas estruturas, com o que cada uma respondeu melhor' : 'Um fluxo de eventos que se divide em duas estruturas')
  // no modo anotado o fluxo é comprimido à esquerda para abrir espaço às legendas
  const k = annotated ? 0.62 : 1, jx = annotated ? 450 : 700, sx = jx + 220
  let ticks = ''
  for (let i = 0; i < 190; i++) {
    const px = rnd() * 680, py = 150 + (rnd() - 0.5) * (40 + px * 0.05)
    ticks += `M${(px * k).toFixed(1)} ${(py - 9).toFixed(1)}v18`
  }
  s += `<path d="${ticks}" stroke="var(--slate)" stroke-width="2" opacity="0.75"/>`
  s += `<path d="M${jx} 150 C ${jx + 80} 150, ${jx + 100} 70, ${jx + 200} 70" class="wire pg" stroke="var(--pg)" stroke-width="2.5" fill="none"/>`
  s += `<path d="M${jx} 150 C ${jx + 80} 150, ${jx + 100} 230, ${jx + 200} 230" stroke="var(--cs)" stroke-width="2.5" fill="none"/>`
  s += `<circle cx="${jx}" cy="150" r="8" fill="var(--signal)"/>`
  // estrutura relacional: linhas de uma tabela
  for (let r = 0; r < 6; r++) s += `<rect x="${sx}" y="${22 + r * 17}" width="${annotated ? 250 : 420}" height="11" fill="var(--pg)" opacity="${0.35 + r * 0.1}"/>`
  // estrutura wide-column: partições com células
  for (let p = 0; p < 7; p++) for (let c = 0; c < 5; c++) s += `<rect x="${sx + p * (annotated ? 37 : 62)}" y="${190 + c * 17}" width="${annotated ? 28 : 50}" height="11" fill="var(--cs)" opacity="${0.4 + c * 0.1}"/>`
  if (annotated) {
    const tx = sx + 290
    s += `<text x="${tx}" y="46" class="t-strong" style="fill:var(--ink);font-family:var(--font-display);font-weight:600;font-size:30px">Índice B-tree: encontra e entrega o evento</text>`
    s += `<text x="${tx}" y="86" style="fill:var(--ink-2);font-size:24px">E1–E3 · PostgreSQL ${xf(F.readsW5.min, 2)} a ${xf(F.readsW5.max, 2)} (Windows, 5 M)</text>`
    s += `<text x="${tx}" y="214" style="fill:var(--ink);font-family:var(--font-display);font-weight:600;font-size:30px">Partição + contador: entrega a resposta pronta</text>`
    s += `<text x="${tx}" y="254" style="fill:var(--ink-2);font-size:24px">E4 · Cassandra ${xf(F.e4w[5].ratio, 2)} (Windows) · ${xf(F.e4a.ratio, 2)} (Arch)</text>`
  } else {
    s += `<text x="1380" y="74" style="fill:var(--slate);font-family:var(--font-mono);font-size:20px;letter-spacing:.08em">LINHAS + ÍNDICES</text>`
    s += `<text x="1380" y="234" style="fill:var(--slate);font-family:var(--font-mono);font-size:20px;letter-spacing:.08em">PARTIÇÕES + CONTADORES</text>`
  }
  el.innerHTML = s + '</svg>'
}

/* =====================================================================
 * Tabelas (visão tabular para acessibilidade e apêndice)
 * ===================================================================== */
export function scaleTable(el, { campaign = 'windows' } = {}) {
  const ops = data[campaign].ops
  const sizes = data[campaign].sizes.map((s) => s.n)
  let t = '<table class="data compact"><thead><tr><th>Exp.</th><th>Operação</th>'
  for (const n of sizes) t += `<th class="n">PG ${fmt(n / 1e6, 0)} M</th><th class="n">CS ${fmt(n / 1e6, 0)} M</th><th class="n">Razão</th>`
  t += '</tr></thead><tbody>'
  for (const op of ops) {
    t += `<tr class="${op.id === 'overview_7d' ? 'hl' : ''}"><td class="mono">${op.exp}</td><td>${esc(op.label)}</td>`
    for (const n of sizes) {
      const p = pointAt(op, n)
      t += `<td class="n">${ms(p.pg.median)}</td><td class="n">${ms(p.cs.median)}</td><td class="n">${p.faster === 'postgresql' ? 'PG' : 'CS'} ${xf(p.ratio, 2)}${p.iqr_separated ? '' : '*'}</td>`
    }
    t += '</tr>'
  }
  el.innerHTML = t + '</tbody></table>'
}

export function historicTable(el) {
  let t = '<table class="data compact"><thead><tr><th>Exp.</th><th>Operação</th><th class="n">PG [p25–p75]</th><th class="n">CS [p25–p75]</th><th class="n">Banco PG / CS</th><th class="n">Razão</th></tr></thead><tbody>'
  for (const o of data.historic.main) {
    t += `<tr class="${o.id === 'overview_7d' ? 'hl' : ''}"><td class="mono">${o.exp}</td><td>${esc(o.label)}</td><td class="n">${ms(o.pg.median)} [${ms(o.pg.p25)}–${ms(o.pg.p75)}]</td><td class="n">${ms(o.cs.median)} [${ms(o.cs.p25)}–${ms(o.cs.p75)}]</td><td class="n">${ms(o.pg_db)} / ${ms(o.cs_db)}</td><td class="n">${o.faster === 'postgresql' ? 'PG' : 'CS'} ${xf(o.ratio, 1)}</td></tr>`
  }
  el.innerHTML = t + '</tbody></table>'
}

export function writesTable(el) {
  const rows = [...data.windows.writes.map((w) => ({ ...w, env: 'Windows' })), ...data.arch.writes.map((w) => ({ ...w, env: 'Arch' }))]
  let t = '<table class="data compact"><thead><tr><th>Campanha</th><th class="n">Massa</th><th>Política</th><th class="n">CREATE PG / CS</th><th class="n">UPDATE PG / CS</th><th class="n">DELETE PG / CS</th></tr></thead><tbody>'
  for (const r of rows) {
    const cell = (k) => {
      const pg = r[k].postgresql.median_ms, cs = r[k].cassandra.median_ms
      return `<td class="n">${pg < cs ? `<strong>${ms(pg)}</strong>` : ms(pg)} / ${cs < pg ? `<strong>${ms(cs)}</strong>` : ms(cs)}</td>`
    }
    t += `<tr><td>${r.env}</td><td class="n">${fmt(r.logical_events / 1e6, 0)} M</td><td>${r.config === 'padrao' ? 'padrão' : 'antes do fsync'}</td>${cell('create')}${cell('update')}${cell('delete')}</tr>`
  }
  el.innerHTML = t + '</tbody></table>'
}

export function e5Table(el) {
  let t = '<table class="data compact"><thead><tr><th>Campanha</th><th class="n">Massa</th><th class="n">PG agregação</th><th class="n">PG view (leitura)</th><th class="n">PG REFRESH</th><th class="n">CS rollup (banco)</th></tr></thead><tbody>'
  for (const c of data.windows.control) t += `<tr><td>Windows</td><td class="n">${fmt(c.logical_events / 1e6, 0)} M</td><td class="n">${ms(c.pg_on_read_aggregate_7d)}</td><td class="n">${ms(c.pg_mv_read_7d)}</td><td class="n">${ms(c.pg_mv_refresh_full)}</td><td class="n">${ms(c.cassandra_rollup_db_7d)}</td></tr>`
  for (const c of data.arch.control) t += `<tr><td>Arch</td><td class="n">${fmt(c.logical_events / 1e6, 0)} M</td><td class="n">${ms(c.pg_on_read_aggregate_7d)}</td><td class="n">${ms(c.pg_mv_read_7d)}</td><td class="n">${ms(c.pg_mv_refresh_full)}</td><td class="n">${ms(c.cassandra_rollup_db_7d)}</td></tr>`
  el.innerHTML = t + '</tbody></table>'
}

export const CHARTS = { e6Compact, e4Scale, readsDumbbell, strip, e5Dots, e6Writes, n1Chart, scenarios, milestones, variationChart, panelFields, stream,
  scaleTable, historicTable, writesTable, e5Table }

/** Desenha todos os [data-chart] antes da inicialização do Reveal (para que os fragmentos existam). */
export function renderCharts(root = document) {
  const failed = []
  root.querySelectorAll('[data-chart]').forEach((el) => {
    const fn = CHARTS[el.dataset.chart]
    if (!fn) { failed.push(el.dataset.chart); return }
    const opts = el.dataset.opts ? JSON.parse(el.dataset.opts) : {}
    try { fn(el, opts) } catch (e) { failed.push(`${el.dataset.chart}: ${e.message}`); el.innerHTML = '<p class="small alert-ink">Gráfico indisponível</p>' }
  })
  return failed
}
