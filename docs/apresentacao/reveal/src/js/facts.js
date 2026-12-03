// Fatos derivados de src/data/resultados.json (gerado por scripts/extract_data.py).
// Os slides citam números via <span data-f="caminho" data-fmt="formato">; nada é digitado à mão.
import data from '../data/resultados.json'
import { fmt, int, ms, x, gb, pct, mi } from './format.js'

const byId = (ops) => Object.fromEntries(ops.map((o) => [o.id, o]))
export const W = byId(data.windows.ops)
export const A = byId(data.arch.ops)
export const H = byId(data.historic.main)
export const N1 = byId(data.historic.n1)

const pointAt = (op, n) => op.points.find((p) => p.n === n)
const M1 = 1_000_000, M2 = 2_000_000, M5 = 5_000_000

const ratioOf = (p) => (p.faster === 'postgresql' ? p.cs.median / p.pg.median : p.pg.median / p.cs.median)
const readIds = ['e1_read_by_id', 'q1_device_hot_page', 'q1_device_hot_10pages', 'q1_device_cold_page', 'q2_ip_hot_page', 'q3_alerts_page']
const panelIds = ['overview_7d', 'overview_1d', 'overview_7d_alerts']

function range(ops, ids, n) {
  const r = ids.map((id) => pointAt(ops[id], n).ratio)
  return { min: Math.min(...r), max: Math.max(...r), wins: ids.filter((id) => pointAt(ops[id], n).faster === 'postgresql').length }
}

const wc = (n) => data.windows.control.find((c) => c.logical_events === n)
const ww = (n, cfg) => data.windows.writes.find((w) => w.logical_events === n && w.config === cfg)
const aw = (cfg) => data.arch.writes.find((w) => w.config === cfg)
const b = data.bulk
const w5 = data.windows.sizes.find((s) => s.n === M5)
const a5 = data.arch.sizes[0]

export const F = {
  e4w: Object.fromEntries([[1, M1], [2, M2], [5, M5]].map(([k, n]) => {
    const p = pointAt(W.overview_7d, n)
    return [k, { pg: p.pg.median, cs: p.cs.median, pgdb: p.pg.db, csdb: p.cs.db, ratio: p.ratio, covered: p.covered,
      rep: p.replicates.map((r) => r.ratio) }]
  })),
  e4a: (() => { const p = A.overview_7d.points[0]; return { pg: p.pg.median, cs: p.cs.median, pgdb: p.pg.db, csdb: p.cs.db, ratio: p.ratio } })(),
  e4a1d: A.overview_1d.points[0].ratio,
  e4aAl: A.overview_7d_alerts.points[0].ratio,
  e4w1d: pointAt(W.overview_1d, M5).ratio,
  e4wAl: pointAt(W.overview_7d_alerts, M5).ratio,
  q1w5: (() => { const p = pointAt(W.q1_device_hot_page, M5); return { pg: p.pg.median, cs: p.cs.median, pgdb: p.pg.db, csdb: p.cs.db, ratio: p.ratio, covered: p.covered } })(),
  readsW5: range(W, readIds, M5),
  readsW1: range(W, readIds, M1),
  readsA: range(A, readIds, M5),
  e1w5iqr: pointAt(W.e1_read_by_id, M5).iqr_separated,
  e5w: Object.fromEntries([[1, M1], [2, M2], [5, M5]].map(([k, n]) => {
    const c = wc(n); return [k, { agg: c.pg_on_read_aggregate_7d, mv: c.pg_mv_read_7d, refresh: c.pg_mv_refresh_full, cs: c.cassandra_rollup_db_7d }]
  })),
  e5a: (() => { const c = data.arch.control[0]; return { agg: c.pg_on_read_aggregate_7d, mv: c.pg_mv_read_7d, refresh: c.pg_mv_refresh_full, cs: c.cassandra_rollup_db_7d } })(),
  e5h: data.historic.control,
  e6w5: { def: ww(M5, 'padrao'), off: ww(M5, 'antes_do_fsync') },
  e6a: { def: aw('padrao'), off: aw('antes_do_fsync') },
  n1: { page: { before: N1.q1_device_hot_page.cs.median, after: H.q1_device_hot_page.cs.median } },
  hist: { e4: H.overview_7d.ratio, e4pg: H.overview_7d.pg.median, e4cs: H.overview_7d.cs.median },
  bulk: {
    events: b.pg_rows_5m, sample: b.sample_events, logical: b.profile_5m.logical_events,
    alerts: b.profile_5m.alert_events, csLive: b.cs_live_rows_5m, seed: b.seed,
    devices: b.devices, campaigns: b.campaigns, ips: b.profile_5m.distinct_source_ips,
    days: b.window.days, cells: b.rollups.at(-1).cells,
    perDayMin: b.profile_5m.events_per_date.min, perDayMax: b.profile_5m.events_per_date.max,
    ipv4: b.profile_5m.ip_family.ipv4, ipv6: b.profile_5m.ip_family.ipv6,
    pg20: b.load_20m.postgresql.checkpoint, cs20: b.load_20m.cassandra.checkpoint,
    maxPart: b.partitions_5m.events_by_device_day.max_rows,
    maxPartIp: b.partitions_5m.events_by_ip_day.max_rows,
    maxPartAl: b.partitions_5m.alerts_by_severity_day.max_rows,
    p50Dev: b.partitions_5m.events_by_device_day.p50_rows,
    partsDev: b.partitions_5m.events_by_device_day.partitions,
    partsIp: b.partitions_5m.events_by_ip_day.partitions,
    partsAl: b.partitions_5m.alerts_by_severity_day.partitions,
    pgDb: w5.storage.pg_database_bytes, csKs: w5.storage.cs_keyspace_bytes, csSys: w5.storage.cs_system_bytes,
    pgDbA: a5.storage.pg_database_bytes, csKsA: a5.storage.cs_keyspace_bytes,
    pgEvents: b.pg_tables_5m.events, pgRegistry: b.pg_tables_5m.event_registry,
    csById: b.cs_tables_5m.events_by_id, csPaxos: b.cs_tables_5m.paxos,
    plan: b.pg_first_page_plans_5m.q1_hot_device_7d,
    validations: b.validations.filter((v) => v.n >= M1),
    drifts: b.drifts,
  },
  env: {
    win: w5.host, winDocker: w5.docker, arch: a5.host, archDocker: a5.docker,
    pg: w5.pg_version, cs: w5.cs_version,
    winCache: w5.cache, archCache: a5.cache,
    winRun: w5.main_run, archRun: a5.main_run, winRep: w5.replicates,
    commits: b.run_commits,
  },
  excluded: data.excluded_runs,
}

// variação 1 M → 5 M por operação, em %
export const variation = data.windows.ops.map((op) => {
  const a = pointAt(op, M1), z = pointAt(op, M5)
  return { id: op.id, label: op.label, exp: op.exp, pg: (z.pg.median / a.pg.median - 1) * 100, cs: (z.cs.median / a.cs.median - 1) * 100,
    pgR: z.pg.median / a.pg.median, csR: z.cs.median / a.cs.median }
})

const FORMATS = {
  x2: (v) => x(v, 2), x1: (v) => x(v, 1), ms, int, f0: (v) => fmt(v, 0), f1: (v) => fmt(v, 1), f2: (v) => fmt(v, 2),
  f3: (v) => fmt(v, 3), ratioPct: (v) => `${fmt(v * 100, 1)}%`, mb: (v) => `${fmt(v / 1e6, 0)} MB`, gib: (v) => `${fmt(v, 2)} GiB`, gb: (v) => gb(v, 2), gb1: (v) => gb(v, 1), pct, mi, raw: (v) => String(v),
}

function get(path) {
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), F)
}

/** Preenche todos os [data-f] do documento. Retorna os caminhos não resolvidos (para a auditoria). */
export function bindFacts(root = document) {
  const missing = []
  root.querySelectorAll('[data-f]').forEach((el) => {
    const v = get(el.dataset.f)
    if (v == null || (typeof v === 'number' && Number.isNaN(v))) { missing.push(el.dataset.f); el.textContent = '—'; return }
    el.textContent = (FORMATS[el.dataset.fmt || 'raw'] || FORMATS.raw)(v)
  })
  return missing
}

export { data, pointAt, ratioOf, M1, M2, M5, readIds, panelIds }
