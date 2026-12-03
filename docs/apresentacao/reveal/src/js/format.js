// Formatação pt-BR para números da apresentação.
const cache = new Map()
const nf = (min, max) => {
  const key = `${min}-${max}`
  if (!cache.has(key)) cache.set(key, new Intl.NumberFormat('pt-BR', { minimumFractionDigits: min, maximumFractionDigits: max }))
  return cache.get(key)
}

/** número com casas fixas: fmt(452.647, 1) → "452,6" */
export const fmt = (v, d = 0) => (v == null || Number.isNaN(v) ? '—' : nf(d, d).format(v))
/** inteiro com separador de milhar: int(5000024) → "5.000.024" */
export const int = (v) => fmt(v, 0)
/** milissegundos com casas adaptativas */
export const ms = (v) => (v == null ? '—' : v >= 100 ? fmt(v, 1) : v >= 10 ? fmt(v, 2) : fmt(v, 2))
/** razão: x(53.83) → "53,83×" */
export const x = (v, d = 2) => `${fmt(v, d)}×`
/** bytes em GB decimais */
export const gb = (b, d = 2) => `${fmt(b / 1e9, d)} GB`
/** milhões curtos: mi(5000000) → "5 M" */
export const mi = (n) => `${fmt(n / 1e6, n % 1e6 ? 1 : 0)} M`
/** variação percentual */
export const pct = (v, d = 0) => `${v > 0 ? '+' : ''}${fmt(v, d)}%`
