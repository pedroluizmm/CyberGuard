# CyberGuard · apresentação final (Reveal.js)

Apresentação oral do projeto, em pt-BR e 16:9 (quadro fixo de 1920 × 1080), com **exatamente 15 slides**,
sem slides verticais, apêndice ou páginas de contingência. Duração prevista: 20 minutos.
Cada slide tem uma **animação de 3–6 s que começa sozinha** ao entrar, mostra uma transformação
(dados percorrendo a arquitetura, consultas descendo a B-tree, contadores sendo incrementados, gráficos
crescendo a partir dos resultados reais) e para no estado final. O PDF mostra esses estados finais.

A versão anterior, de 15 slides com fragmentos por clique, está preservada: fonte em `anterior-15.html`
(usa `src/main.js` e `src/styles/deck.css`, intactos), build com `npm.cmd run build:anterior`
(`offline-anterior/`) e HTML, PDFs, roteiro e documentos congelados em `referencia-15-v1/`.
O deck mais antigo (`docs/apresentacao/slides.html`) e a versão técnica de 57 slides também continuam intactos.

| Entregável | Onde |
| --- | --- |
| Apresentação (fonte) | `index.html`, `src/` |
| Build offline, um único arquivo | `offline/index.html` (abre com duplo clique, sem servidor e sem internet) |
| PDF | `export/CyberGuard_Reveal.pdf` (15 páginas, estados finais das animações) |
| PDF com notas | `export/CyberGuard_Reveal_com_notas.pdf` (30 páginas: slide + notas) |
| Roteiro dos apresentadores | `ROTEIRO.md` (gerado das notas, com tempos e o que narrar durante cada animação) |
| Documento de apoio | `APOIO.md` (perguntas prováveis, tabelas e onde está cada evidência) |
| Versão anterior (15 slides, fragmentos) | `referencia-15-v1/` e `anterior-15.html` |
| Vídeos e capturas das animações | `auditoria/` (gerado por `npm.cmd run audit`; não versionado) |
| Versão técnica de referência (57 slides) | `referencia-57/` (HTML offline, PDFs, roteiro) e fonte em `tecnico.html` |
| Identidade visual | `IDENTIDADE.md` |
| Auditoria visual e funcional | `AUDITORIA.md` |

## Roteiro dos 15 slides

| # | Slide | Animação | Tempo |
| --- | --- | --- | --- |
| 1 | CyberGuard — Cassandra × PostgreSQL | fluxo de eventos se divide em linhas (PG) e células de partição (CS) | 0:00 |
| 2 | O que é o Apache Cassandra? | anel conceitual: tokens, gossip, coordenador e réplicas (RF = 3; no laboratório, 1 nó) | 0:40 |
| 3 | Cassandra × PostgreSQL | os mesmos 8 eventos entram na tabela + B-tree e nas partições; consulta "device = B" | 2:10 |
| 4 | Modelagem dos bancos | evento lógico vira 1 linha no PG e 3–4 linhas + contador no CS | 3:20 |
| 5 | Arquitetura do CyberGuard | carga em dois fluxos separados (sem escrita dupla); GET do dashboard e JSON de volta | 4:30 |
| 6 | Geração e massa de dados | seed → chunks → manifesto; barras de 1 a 5 M com 22/22 por marco | 5:30 |
| 7 | Processamento das consultas | Q1: descida na B-tree e página × partições, candidatos e leituras por ID | 6:20 |
| 8 | Pré-agregação de dados | varredura de 1.224.610 entradas × leitura de ≤ 2.520 contadores | 7:20 |
| 9 | Metodologia e métricas | pipeline pré-aquecimento → aquecimento → 30 medições → equivalência → resultados | 8:00 |
| 10 | Benchmarks de leitura — E1–E3 | dumbbell log das medianas e faixas p25–p75; razões contadas | 8:40 |
| 11 | Benchmarks de agregação — E4 | PG cresce com a massa, CS plano; 53,83× (Windows) e 113,54× (Arch), separados | 9:30 |
| 12 | Escrita e durabilidade — E5 e E6 | barras log do E5 (fronteiras distintas) e pares de barras do E6 | 10:20 |
| 13 | Consistência e integridade | falha entre LWT e contador: versão histórica × versão final com intenção durável | 11:10 |
| 14 | Demonstração prática | captura do dashboard com os cinco pontos do roteiro destacados | 12:00 |
| 15 | Conclusão | barras divergentes PG ← → CS e limitações | 16:00–20:00 |

## Apresentar

Abra `offline/index.html` no Chrome ou no Edge, em tela cheia (`F11`).

| Tecla | Ação |
| --- | --- |
| `→` / `Espaço` | próximo slide (não há fragmentos) |
| `R` | repete a animação do slide atual |
| `S` | modo do apresentador: notas, próximo slide e cronômetro, em outra janela |
| `Esc` / `O` | visão geral dos 15 slides |
| `B` / `.` | tela escura (pausa) |

Não há avanço automático: a animação termina e o slide fica parado no estado final. Sair do slide cancela a
animação; voltar a reinicia. Na visão geral (`Esc`) nada anima. Movimento reduzido: o deck respeita
`prefers-reduced-motion`, ou use `offline/index.html?motion=reduced`; os slides aparecem direto no estado final.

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
npm.cmd run audit             # layout em 1920×1080 e 1366×768, início/meio/fim de cada animação,
                              # ciclo de vida, PDF e vídeos (.webm); falha se não forem exatamente 15 slides
npm.cmd run audit -- --no-video   # o mesmo, sem gravar vídeos (mais rápido)
npm.cmd run pdf               # export/CyberGuard_Reveal.pdf (15 páginas)
npm.cmd run pdf -- --notes    # export/CyberGuard_Reveal_com_notas.pdf
npm.cmd run notes             # ROTEIRO.md
npm.cmd run build:anterior    # versão anterior de 15 slides em offline-anterior/
npm.cmd run build:tecnico     # versão de 57 slides em offline-tecnico/ (referência)
npm.cmd run audit:v1          # auditoria da versão com fragmentos (scripts/audit.mjs)
```

Ordem depois de qualquer mudança: `build` → `audit` → `pdf` (e `pdf -- --notes`) → `notes`.
A auditoria do deck técnico: `node scripts/audit.mjs --url <offline-tecnico/tecnico.html> --expect 0`.
Os vídeos usam o screencast do Chrome e o ffmpeg que acompanha o Playwright (`ms-playwright/ffmpeg-*`);
para outro, defina `FFMPEG_PATH`.

### Dados

Nenhum número dos slides é digitado à mão. `scripts/extract_data.py` lê os resultados versionados
(`benchmarks/results/`, `data/bulk/`) e grava `src/data/resultados.json`; os slides citam valores por
`<span data-f="caminho" data-fmt="formato">` (resolvidos em `src/js/facts.js`) e os gráficos SVG são
desenhados do mesmo arquivo (cenas em `src/v2/scenes/`). A auditoria falha se algum caminho não resolver.
`npm.cmd run data` só lê arquivos: não executa benchmarks, cargas nem consultas.

### Capturas do dashboard

Com Compose, API e frontend ativos: `npm.cmd run capture` salva `src/assets/capturas/*.png` e depois
`npm.cmd run build`. O script só abre telas; se a API não responder ou a tela mostrar alerta de erro,
não salva nada. Com `visao-geral.png` presente, o slide 14 passa a usá-la no lugar da captura de 2 M.

### Ensaio final reduzido

O slide 13 mostra "não verificado" para o ensaio da versão final, porque não há resultado versionado.
Para preenchê-lo, edite `src/data/ensaio-final.json` com `"status": "medido"`, a pasta de origem em
`"fonte"` e as linhas `{ "operacao", "sem_ms", "com_ms" }`, e reconstrua.

## Animações

O motor fica em `src/v2/motion.js` (Web Animations API + `requestAnimationFrame`, sem bibliotecas).
O princípio é que **o DOM estático de cada slide já é o estado final**:

- cada cena (`src/v2/scenes/a.js`, `b.js`, `c.js`, uma por `id` de `<section>`) tem `build()`, que desenha
  o estado final em SVG a partir de `resultados.json`, e `play(tl)`, que monta a sequência;
- toda animação é criada pausada com `fill: 'both'`: enquanto espera o atraso mostra o estado inicial e,
  ao terminar, segura um quadro idêntico ao estático; partículas e pulsos são temporários (camada `.fx`);
- `slidechanged` cancela a cena anterior e arma a nova; `slidetransitionend` (ou 650 ms) inicia; ao fim, a
  sequência é cancelada ("assentamento"), o que devolve exatamente o DOM estático, com texto nítido;
- PDF (`?print-pdf`), visão geral e movimento reduzido nunca armam a sequência, então mostram o estado final;
- `window.__motion` (`id`, `state`, `duration`, `plays`, `anims`, `particles`) expõe o estado para a auditoria.

Para mudar uma animação, edite o `play()` da cena e rode `npm.cmd run audit`: ela confere que o quadro
final animado é igual ao estático (diferença de pixels) e que a duração fica entre 3 e 6 s.

## Estrutura

```
index.html                 15 slides e notas (<aside class="notes">); carrega src/v2/main.js
anterior-15.html           versão anterior de 15 slides (fragmentos); carrega src/main.js
tecnico.html               versão técnica de 57 slides (referência)
referencia-15-v1/          HTML, PDFs, roteiro e documentos da versão anterior, congelados
referencia-57/             build, PDFs e roteiro da versão técnica, congelados
src/v2/main.js             Reveal, ciclo de vida das animações, tecla R, links da demo
src/v2/motion.js           motor de animação (Timeline: fade, pop, draw, count, travel, ring…)
src/v2/svg.js              primitivas SVG (1 unidade = 1 px do quadro)
src/v2/scenes/             cenas dos 15 slides (estado final + sequência)
src/v2/deck.css            escala tipográfica, cores e classes das cenas
src/styles/tokens.css      cores e fontes ("Signal & Structure"), compartilhado
src/main.js, src/js/charts.js, src/styles/deck.css   versão anterior (não usados pelo index.html)
src/js/facts.js            fatos derivados dos resultados + formatação pt-BR
src/data/                  resultados.json (gerado) e ensaio-final.json
scripts/                   extract_data.py, audit_motion.mjs, audit.mjs, lib/inspect_layout.mjs,
                           export_pdf.mjs, export_notes.mjs, capture_dashboard.mjs, build_tecnico.mjs
```

Dependências fixadas: reveal.js 5.2.1, vite 6.4.6, vite-plugin-singlefile 2.3.4, @fontsource
(Space Grotesk, Inter, IBM Plex Mono) 5.3.0, playwright-core 1.65.2. Nada é carregado de CDN.
