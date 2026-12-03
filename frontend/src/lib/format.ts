const integer = new Intl.NumberFormat('pt-BR')
const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })

export const fmtInt = (value: number) => integer.format(value)
export const fmtCompact = (value: number) => (Math.abs(value) < 10000 ? integer.format(value) : compact.format(value))

/** Milliseconds with precision that matches their magnitude. */
export function fmtMs(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—'
  const digits = value < 10 ? 2 : value < 100 ? 1 : 0
  // Round the binary value first (3.735 -> 3,73), matching the methodology tables; Intl alone rounds ties up.
  const rounded = Number(value.toFixed(digits))
  return `${rounded.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits })} ms`
}

export const fmtRatio = (value: number | null | undefined) =>
  value ? `${value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}×` : '—'

export const fmtPct = (part: number, whole: number) =>
  whole ? `${((100 * part) / whole).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%` : '0%'

/** A 0..1 ratio as a percentage ("98,9%"); "—" when unknown. */
export const fmtShare = (ratio: number | null | undefined) =>
  ratio === null || ratio === undefined || !Number.isFinite(ratio) ? '—'
    : `${(100 * ratio).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`

/** Signed relative change between two medians ("+412%", "−3%"). */
export function fmtDelta(before: number | null | undefined, after: number | null | undefined): string {
  if (!before || after === null || after === undefined) return '—'
  const pct = (100 * (after - before)) / before
  const digits = Math.abs(pct) < 10 ? 1 : 0
  const text = Math.abs(pct).toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits })
  return `${pct > 0 ? '+' : pct < 0 ? '−' : ''}${text}%`
}

/** Dataset sizes: 1000000 -> "1 M", 2500000 -> "2,5 M" (milhões de eventos lógicos). */
export const fmtEvents = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} M` : integer.format(n)

export function fmtBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || !Number.isFinite(bytes)) return '—'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let value = bytes, unit = 0
  while (value >= 1000 && unit < units.length - 1) { value /= 1000; unit++ }
  return `${value.toLocaleString('pt-BR', { maximumFractionDigits: value < 10 && unit ? 2 : 1 })} ${units[unit]}`
}

const two = (n: number) => String(n).padStart(2, '0')
/** All times are UTC in this project; the UI says so explicitly. */
export function fmtUtc(iso: string, withSeconds = false): string {
  const d = new Date(iso)
  const base = `${two(d.getUTCDate())}/${two(d.getUTCMonth() + 1)} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}`
  return withSeconds ? `${base}:${two(d.getUTCSeconds())}.${String(d.getUTCMilliseconds()).padStart(3, '0')}` : base
}
export const fmtDay = (iso: string) => {
  const d = new Date(iso)
  return `${two(d.getUTCDate())}/${two(d.getUTCMonth() + 1)}`
}
export const fmtDate = (iso: string) => `${fmtDay(iso)}/${new Date(iso).getUTCFullYear()}`
const WEEKDAY = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
export const fmtWeekday = (iso: string) => WEEKDAY[new Date(iso).getUTCDay()]
export const fmtHour = (iso: string) => `${two(new Date(iso).getUTCHours())}h`

/** "26/10 – 01/11/2026 · 7 dias" for a half-open [from, to) window of whole days. */
export function fmtPeriod(from: string, to: string): string {
  const last = new Date(Date.parse(to) - 1).toISOString()
  const days = Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)
  const range = days <= 1 ? fmtDate(from) : `${fmtDay(from)} – ${fmtDate(last)}`
  return `${range} · ${days} ${days === 1 ? 'dia' : 'dias'}`
}

export function median(values: number[]): number | null {
  if (!values.length) return null
  const s = [...values].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

/** Clean axis ticks (1/2/5 x 10^k) from 0 to >= max. */
export function niceTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0]
  const raw = max / count
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? raw
  const ticks: number[] = []
  for (let v = 0; v <= max + step * 0.999; v += step) ticks.push(Math.round(v))
  return ticks
}

export function formatPower(power?: { on_ac_power?: boolean; battery_percent?: number; power_plan?: string } | null) {
  if (typeof power?.on_ac_power !== 'boolean') return 'energia não registrada'
  const state = power.on_ac_power ? 'na tomada' : 'na bateria'
  const charge = !power.on_ac_power && Number.isFinite(power.battery_percent) ? ' (' + power.battery_percent + '%)' : ''
  return state + charge + (power.power_plan ? ', plano ' + power.power_plan : '')
}
