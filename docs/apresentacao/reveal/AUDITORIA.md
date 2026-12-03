# Auditoria da apresentação animada (15 slides)

Data: 03/12/2026. Ferramentas: `scripts/audit_motion.mjs` (playwright-core 1.65.2 + Chrome do sistema)
sobre o build `offline/index.html`; PyMuPDF para os PDFs; ffmpeg do Playwright para os vídeos; inspeção
visual das capturas e das folhas de contato. Relatório bruto: `auditoria/auditoria-movimento.json`
(regenerável, não versionado). A auditoria da versão anterior está em `referencia-15-v1/AUDITORIA_15_v1.md`.

## Estrutura

| Verificação | Resultado |
| --- | --- |
| Slides | 15 horizontais, 0 verticais, 0 ocultos, nenhum fragmento |
| Ordem | capa, Cassandra, comparação, modelagem, arquitetura, massa, consultas, pré-agregação, metodologia, E1–E3, E4, E5–E6, consistência, demonstração, conclusão |
| Rodapé, número de página, título pequeno, "Perguntas?" | ausentes |
| `export/CyberGuard_Reveal.pdf` | 15 páginas, estados finais completos |
| `export/CyberGuard_Reveal_com_notas.pdf` | 30 páginas (slide + notas) |
| `ROTEIRO.md` | 15 slides, 0 sem notas, tempos de 0:00 a 20:00 |
| Fatos sem valor / cenas com falha / erros de console | 0 / 0 / 0 |

## Layout do estado final (1920 × 1080 e 1366 × 768)

Texto fora do quadro, cortado, saindo de caixa, cruzando caixa ou sobreposto: **0** nos dois tamanhos.
Contraste abaixo de WCAG AA: **0** (texto sobre forma preenchida é medido contra a forma).
Menor corpo: 28 px no quadro, ou 19,9 px na tela de 1366 × 768.

## Animações (1920 × 1080)

Cada slide foi aberto com um único comando de navegação, sem clique. Capturas aos ~120 ms (inicial),
~45 % da duração (intermediário) e após o fim (final). Δ = porcentagem de pixels diferentes.

| # | Slide | Início | Duração | Animações | Partículas | Δ inicial→final | Δ meio→final | Δ final × estático |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | capa | 342 ms | 3,9 s | 161 | 28 | 12,1 % | 4,9 % | 0 % |
| 2 | cassandra | 539 ms | 5,7 s | 79 | 16 | 9,5 % | 4,1 % | 0 % |
| 3 | comparacao | 524 ms | 5,4 s | 96 | 33 | 15,9 % | 10,6 % | 0 % |
| 4 | modelagem | 524 ms | 5,9 s | 63 | 28 | 8,2 % | 3,4 % | 0 % |
| 5 | arquitetura | 564 ms | 6,0 s | 83 | 38 | 6,7 % | 1,9 % | 0 % |
| 6 | massa | 521 ms | 5,4 s | 53 | 7 | 14,7 % | 10,5 % | 0 % |
| 7 | consultas | 534 ms | 6,1 s | 195 | 84 | 9,8 % | 4,0 % | 0 % |
| 8 | preagregacao | 584 ms | 5,2 s | 863 | 81 | 12,6 % | 7,7 % | 0 % |
| 9 | metodologia | 536 ms | 5,7 s | 72 | 4 | 6,9 % | 4,6 % | 0 % |
| 10 | e1e3 | 529 ms | 3,5 s | 51 | 0 | 4,0 % | 2,8 % | 0 % |
| 11 | e4 | 532 ms | 4,4 s | 28 | 0 | 5,1 % | 3,8 % | 0 % |
| 12 | e5e6 | 556 ms | 4,8 s | 53 | 0 | 11,3 % | 6,4 % | 0 % |
| 13 | consistencia | 518 ms | 6,5 s | 51 | 20 | 7,6 % | 5,7 % | 0 % |
| 14 | demo | 520 ms | 4,8 s | 28 | 0 | 13,1 % | 1,9 % | 0,01 % ¹ |
| 15 | conclusao | 555 ms | 4,0 s | 29 | 0 | 10,0 % | 5,2 % | 0 % |

"Início" é o tempo do comando de navegação até a sequência começar (transição de fade incluída).
¹ o indicador "sistema real" pisca por CSS no slide 14.
O slide 13 dura 6,5 s e o 7, 6,1 s: um pouco acima do limite de 6 s, mantidos porque narram duas versões
(13) e dois caminhos de consulta (7).

## Ciclo de vida

| Verificação | Resultado |
| --- | --- |
| Começa sozinha ao entrar | 15/15 |
| Para no estado final, sem avançar (9 s parado após o fim) | sim; `autoSlide = 0` |
| Sair cancela (animações e partículas restantes no slide anterior) | 0 e 0 |
| Voltar reinicia | sim (`plays` incrementa) |
| Tecla `R` repete | sim |
| Visão geral (`Esc`) | 0 animações rodando; ao fechar, a sequência reinicia |
| `prefers-reduced-motion` | 0 animações, sem transição, estado final direto |
| Modo de impressão (`?print-pdf`) | 15 páginas, 0 animações |
| Modo do apresentador (`S`) | notas, slide atual, próximo e cronômetro |

## Vídeos

`auditoria/videos/01-capa.webm` … `15-conclusao.webm`: 15 vídeos de 1920 × 1080, 25 fps, VP8, com cerca
de 0,4 s do slide anterior, a entrada, a sequência completa e 1 s do estado final (cerca de 29 MB no total).
Gravados por screencast do Chrome e codificados com o ffmpeg do Playwright. Folhas de contato:
`auditoria/folha-movimento-{1,2,3}.png`.

## Defeitos encontrados e corrigidos nesta auditoria

- **Anéis de pulso visíveis antes da hora:** o primeiro quadro-chave tinha opacidade 0,9 → passa a nascer invisível.
- **Final animado ≠ estático (1,5–2,4 %):** com `fill: both`, o Chrome compunha o texto em camadas, com outra
  suavização. Ao fim, a sequência agora é cancelada ("assentamento"), e o final fica idêntico ao estático (0 %).
- **Losangos do E4 deslocados após a animação:** `transform-origin` em linha, deixado por `pop()`, mudava o
  centro do `rotate(45)` do losango. O losango virou polígono e `cancel()` remove os estilos de origem.
- **Slide 5 com 6,6 s:** a parte final da sequência foi encurtada para 6,0 s.
- **Rótulos de contraste e colisão falsos:** texto escuro sobre nós e selos era medido contra o fundo do slide;
  os quadros de destaque da captura do slide 14 contavam como caixas.

## Exatidão dos números

Todos os valores vêm de `src/data/resultados.json` (gerado de `benchmarks/results/` e `data/bulk/` sem
executar nada). Os contadores animados terminam no valor do arquivo e o PDF mostra só os valores finais.
O 53,83× (Windows) e o 113,54× (Arch) aparecem separados, cada um com seu ambiente. Latência HTTP, DB Time,
throughput e as fronteiras do E5 (psql × Server-Timing) estão rotuladas. Os benchmarks são da versão
histórica, anterior ao schema 003, e o slide 13 diz isso.

## Bloqueado ou pendente

- **Captura de 5 M do dashboard:** o Docker continua sem responder (`docker ps` excedeu 20 s; API em
  `:3000` fora do ar; frontend em `:5173` responde). O slide 14 usa a captura real de 23/11 (2 M), rotulada
  como "captura anterior · massa de 2 M · não mostra os números de 5 M". Com os serviços ativos:
  `npm.cmd run capture` e `npm.cmd run build`.
- **Ensaio reduzido da versão final:** sem resultado versionado; o slide 13 mostra "não verificado".
- Nenhum commit, merge ou push. Backend, frontend principal, bancos, volumes, massa e resultados
  experimentais não foram alterados.
