// Capturas reais do dashboard para os slides de contingência.
//
//   npm run capture -- [--dash http://localhost:5173/] [--api http://127.0.0.1:3000]
//
// Pré-requisitos (fora deste script): `docker compose up -d --wait`, `python scripts/run_api.py start`
// e o frontend em modo dev (`npm.cmd --prefix frontend run dev`). O script só lê telas: não grava eventos,
// não roda benchmarks nem altera bancos. Se a API não responder, ou a tela mostrar um alerta de erro,
// nenhuma captura é salva (não se fabrica estado positivo).
import { chromium } from 'playwright-core'
import { existsSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const OUT = resolve(HERE, '../src/assets/capturas')
const args = process.argv.slice(2)
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d }
const DASH = opt('--dash', 'http://localhost:5173/').replace(/\/?$/, '/')
const API = opt('--api', 'http://127.0.0.1:3000').replace(/\/$/, '')
const CHROME = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium']
  .find((p) => p && existsSync(p))
if (!CHROME) throw new Error('Chrome não encontrado; defina CHROME_PATH')

const health = await fetch(`${API}/api/health`).then((r) => r.ok).catch(() => false)
if (!health) {
  console.error(`API indisponível em ${API}/api/health: nenhuma captura gerada.`)
  process.exit(2)
}

const shots = [
  { name: 'visao-geral', hash: 'visao-geral', source: 'Cassandra' },
  { name: 'visao-geral-postgresql', hash: 'visao-geral', source: 'PostgreSQL' },
  { name: 'investigacao', hash: 'investigacao', source: 'Cassandra' },
  { name: 'comparacao', hash: 'comparacao' },
  { name: 'benchmarks', hash: 'benchmarks' },
]

mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch({ executablePath: CHROME, headless: true })
let saved = 0
try {
  for (const s of shots) {
    const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1.5 })
    await page.goto(`${DASH}#${s.hash}`, { waitUntil: 'networkidle' })
    if (s.source) {
      const btn = page.getByRole('radio', { name: new RegExp(s.source, 'i') })
      await btn.first().click()
      await page.waitForLoadState('networkidle')
    }
    // espera o fim dos estados de carregamento
    await page.waitForFunction(() => !document.querySelector('[aria-busy="true"], .skeleton, .loading'), null, { timeout: 60000 })
    if (s.hash === 'visao-geral') {
      await page.getByRole('button', { name: 'Conferir massa', exact: true }).click()
      await page.getByText('Mesmo total nos dois bancos', { exact: true }).waitFor({ timeout: 120000 })
      const totals = await page.locator('.check li strong').allTextContents()
      if (totals.length !== 2 || totals.some(t => t.replace(/\D/g, '') !== '5000000')) {
        throw new Error('A legenda exige 5.000.000 de eventos na janela em cada banco.')
      }
    }
    await page.waitForTimeout(800)
    const alert = await page.locator('[role="alert"]').count()
    if (alert) { console.error(`${s.name}: a tela mostra um alerta de erro; captura descartada.`); await page.close(); continue }
    await page.screenshot({ path: resolve(OUT, `${s.name}.png`) })
    console.log(`salvo: src/assets/capturas/${s.name}.png`)
    saved++
    await page.close()
  }
} finally {
  await browser.close()
}
console.log(`${saved}/${shots.length} capturas. Reconstrua com npm run build.`)
if (saved !== shots.length) process.exitCode = 1
