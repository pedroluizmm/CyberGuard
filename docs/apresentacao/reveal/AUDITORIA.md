# Auditoria da apresentação de 15 slides

Data: 03/12/2026. Ferramentas: `scripts/audit.mjs` (playwright-core 1.65.2 + Chrome do sistema) sobre
`offline/index.html`; PyMuPDF para os PDFs; inspeção visual de todas as capturas.

## Estrutura

| Verificação | Resultado |
| --- | --- |
| Slides | 15, todos horizontais, 0 verticais, nenhum oculto |
| `pdfSeparateFragments` | `false` (um passo final por slide) |
| `export/CyberGuard_Reveal.pdf` | 15 páginas, 1440 × 810 pt, nenhuma em branco |
| `export/CyberGuard_Reveal_com_notas.pdf` | 30 páginas (slide + notas) |
| `ROTEIRO.md` | 15 slides, 0 sem notas; tempos de 0:00 a 20:00 |

## Auditoria automática (1920 × 1080 e 1366 × 768)

Todos os fragmentos visíveis, espera de 1,3 s por slide.

| Verificação | 1920 × 1080 | 1366 × 768 |
| --- | --- | --- |
| Fatos sem valor (`data-f`) | 0 | 0 |
| Gráficos com falha | 0 | 0 |
| Erros no console | 0 | 0 |
| Texto fora do quadro, cortado, colidindo com a fonte ou na margem inferior | 0 | 0 |
| Código cortado | 0 | 0 |
| Textos de diagrama saindo da caixa ou sobrepostos | 0 | 0 |
| Contraste abaixo de WCAG AA | 0 | 0 |
| Menor texto | 18 px (marcas de eixo) | 18 px |

Funcional: fragmentos do E4 avançam um a um; Auto-Animate ativo (3 elementos pareados); teclado,
visão geral e modo do apresentador (notas, próximo slide e cronômetro) funcionam; movimento reduzido
remove transição e Auto-Animate; sem avanço automático.

## Defeitos encontrados e corrigidos

- Fundo branco atrás do quadro (`--r-background-color` padrão) → definido como Carbon.
- Clones do Highlight sobrepostos ao slide e código em linha → `pre{position:relative}`, `code{display:block}`.
- Âmbar ilegível sobre Paper (1,7:1) → `--signal-on-paper` (5,35:1).
- Página em branco no fim do PDF com notas → `pageRanges` explícito.
- Rótulos de diagrama apertados (arquitetura, busca Q1) e eixos log carregados → reposicionados.

## Exatidão dos números

Todos os valores vêm de `src/data/resultados.json`, gerado de `benchmarks/results/` e `data/bulk/` sem
executar nada. O 53,83× (Windows) e o 113,54× (Arch) aparecem separados, cada um com seu ambiente. Os
benchmarks são da versão histórica, anterior ao schema 003, e o slide 13 diz isso.

## Ajuste visual posterior

Removidos de todos os slides: rodapé de fontes (movido para as notas, linha "Fontes:"), título pequeno
acima do título, número do slide e o "Perguntas?" da conclusão. O ambiente "Windows, 5 M" passou para os
rótulos dos gráficos dos slides 7, 8, 10 e 12. Auditoria e exportação refeitas: 15 slides, 0 problemas, PDF
com 15 páginas.

## Bloqueado ou pendente

- **Capturas de 5 M do dashboard:** o Docker Engine não respondeu (HTTP 500 e depois sem resposta em 25 s)
  e não foi reiniciado à força. O slide 14 usa a captura real de 23/11 (2 M), rotulada como tal.
  Gerar com `npm.cmd run capture` quando os serviços estiverem ativos.
- **Ensaio reduzido da versão final:** não há resultado versionado; o slide 13 mostra "não verificado".
- Nenhum commit, merge ou push. Backend, frontend principal, bancos, volumes e resultados não foram alterados.
