# CyberGuard · apresentação final (Reveal.js)

Apresentação oral do projeto, em pt-BR e 16:9 (quadro fixo de 1920 × 1080), com **exatamente 15 slides**,
sem slides verticais, apêndice ou páginas de contingência. Duração prevista: 20 minutos
(8 de fundamentação, 8 de resultados e demonstração, 4 de conclusão). O deck anterior
(`docs/apresentacao/slides.html` e o PDF) continua intacto.

| Entregável | Onde |
| --- | --- |
| Apresentação (fonte) | `index.html`, `src/` |
| Build offline, um único arquivo | `offline/index.html` (abre com duplo clique, sem servidor e sem internet) |
| PDF | `export/CyberGuard_Reveal.pdf` (15 páginas, fragmentos visíveis) |
| PDF com notas | `export/CyberGuard_Reveal_com_notas.pdf` (30 páginas: slide + notas) |
| Roteiro dos apresentadores | `ROTEIRO.md` (gerado das notas, com tempos e cliques) |
| Documento de apoio | `APOIO.md` (perguntas prováveis, tabelas e onde está cada evidência) |
| Versão técnica de referência (57 slides) | `referencia-57/` (HTML offline, PDFs, roteiro) e fonte em `tecnico.html` |
| Identidade visual | `IDENTIDADE.md` |
| Auditoria visual e acadêmica | `AUDITORIA.md` |

## Roteiro dos 15 slides

| # | Slide | Tempo |
| --- | --- | --- |
| 1 | Abertura · "Os mesmos dados. Duas arquiteturas. Diferentes respostas." | 0:00 |
| 2 | Problema e objetivo (H1–H3) | 0:30 |
| 3 | Comparação dos paradigmas | 1:30 |
| 4 | Modelagem dos bancos | 2:30 |
| 5 | Arquitetura do CyberGuard e CRUD | 3:30 |
| 6 | Massa de dados (1 → 5 M, 20 M incompleto) | 4:30 |
| 7 | Como cada banco realiza uma busca | 5:20 |
| 8 | Pré-agregação | 6:20 |
| 9 | Metodologia e métricas | 7:10 |
| 10 | Resultados E1–E3 | 8:00 |
| 11 | Resultados E4 (53,83× Windows · 113,54× Arch) | 8:50 |
| 12 | Resultados E5 e E6 | 9:50 |
| 13 | Consistência e trade-offs | 10:50 |
| 14 | Demonstração prática | 12:00 |
| 15 | Conclusão e encerramento circular | 16:00–20:00 |

## Apresentar

Abra `offline/index.html` no Chrome ou no Edge, em tela cheia (`F11`).

| Tecla | Ação |
| --- | --- |
| `→` / `Espaço` | próximo passo (fragmento) ou slide |
| `S` | modo do apresentador: notas, próximo slide e cronômetro, em outra janela |
| `Esc` / `O` | visão geral dos 15 slides |
| `B` / `.` | tela escura (pausa) |

Não há avanço automático. Movimento reduzido: o deck respeita `prefers-reduced-motion`, ou use
`offline/index.html?motion=reduced` (sem transições nem Auto-Animate; os fragmentos continuam).

### Demonstração

Os links do slide 14 abrem o dashboard em `http://localhost:5173/` (`#visao-geral`, `#investigacao`,
`#comparacao`, `#benchmarks`). Para outro endereço: `offline/index.html?dash=http://host:porta/`.
Para subir o sistema, siga o `README.md` da raiz. Se a demonstração falhar, o próprio slide 14 mostra
uma captura real, rotulada como de 23/11 com 2 M; as capturas de 5 M podem ser geradas com
`npm.cmd run capture` (veja abaixo).

## Desenvolver

Requer Node 20+ e o Chrome instalado (os scripts usam `playwright-core` com o Chrome do sistema;
defina `CHROME_PATH` se ele estiver em outro lugar). No PowerShell, use `npm.cmd`.

```powershell
cd docs/apresentacao/reveal
npm.cmd ci                    # dependências com versões fixas (package-lock.json)
npm.cmd run dev               # http://127.0.0.1:5180 com recarga automática
npm.cmd run build             # offline/index.html
npm.cmd run audit             # 15 slides em 1920×1080 e 1366×768; falha se não forem exatamente 15
npm.cmd run pdf               # export/CyberGuard_Reveal.pdf (15 páginas)
npm.cmd run pdf -- --notes    # export/CyberGuard_Reveal_com_notas.pdf
npm.cmd run notes             # ROTEIRO.md
npm.cmd run build:tecnico     # versão de 57 slides em offline-tecnico/ (referência)
```

Ordem depois de qualquer mudança: `build` → `audit` → `pdf` (e `pdf -- --notes`) → `notes`.
A auditoria do deck técnico: `node scripts/audit.mjs --url <offline-tecnico/tecnico.html> --expect 0`.

### Dados

Nenhum número dos slides é digitado à mão. `scripts/extract_data.py` lê os resultados versionados
(`benchmarks/results/`, `data/bulk/`) e grava `src/data/resultados.json`; os slides citam valores por
`<span data-f="caminho" data-fmt="formato">` (resolvidos em `src/js/facts.js`) e os gráficos SVG são
desenhados do mesmo arquivo (`src/js/charts.js`). A auditoria falha se algum caminho não resolver.
`npm.cmd run data` só lê arquivos: não executa benchmarks, cargas nem consultas.

### Capturas do dashboard

Com Compose, API e frontend ativos: `npm.cmd run capture` salva `src/assets/capturas/*.png` e depois
`npm.cmd run build`. O script só abre telas; se a API não responder ou a tela mostrar alerta de erro,
não salva nada. Com `visao-geral.png` presente, o slide 14 passa a usá-la no lugar da captura de 2 M.

### Ensaio final reduzido

O slide 13 mostra "não verificado" para o ensaio da versão final, porque não há resultado versionado.
Para preenchê-lo, edite `src/data/ensaio-final.json` com `"status": "medido"`, a pasta de origem em
`"fonte"` e as linhas `{ "operacao", "sem_ms", "com_ms" }`, e reconstrua.

## Estrutura

```
index.html                 15 slides e notas (<aside class="notes">)
tecnico.html               versão técnica de 57 slides (referência)
referencia-57/             build, PDFs e roteiro da versão técnica, congelados
src/main.js                Reveal, plugins, capturas, links da demo, movimento reduzido
src/styles/tokens.css      cores, tipos, escala e margens ("Signal & Structure")
src/styles/deck.css        layout, componentes, gráficos, fragmentos personalizados
src/js/facts.js            fatos derivados dos resultados + formatação pt-BR
src/js/charts.js           componentes SVG reutilizáveis
src/data/                  resultados.json (gerado) e ensaio-final.json
scripts/                   extract_data.py, audit.mjs, export_pdf.mjs, export_notes.mjs,
                           capture_dashboard.mjs, build_tecnico.mjs
```

Dependências fixadas: reveal.js 5.2.1, vite 6.4.6, vite-plugin-singlefile 2.3.4, @fontsource
(Space Grotesk, Inter, IBM Plex Mono) 5.3.0, playwright-core 1.65.2. Nada é carregado de CDN.
