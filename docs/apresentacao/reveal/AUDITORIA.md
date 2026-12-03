# Auditoria da apresentação animada (15 slides)

Verificação final de 03/12/2026: Chrome em duas resoluções, sem regravar os vídeos. A tabela de movimento abaixo corresponde ao HTML entregue. Os vídeos descritos mais abaixo são da auditoria anterior.

Ferramentas da auditoria anterior, também em 03/12/2026. Ferramentas: `scripts/audit_motion.mjs` (playwright-core 1.65.2 + Chrome do sistema)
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
| 1 | capa | 361 ms | 3.895 s | 161 | 28 | 12.1 % | 4.93 % | 0 % |
| 2 | cassandra | 528 ms | 5.700 s | 79 | 16 | 9.65 % | 4.08 % | 0 % |
| 3 | comparacao | 536 ms | 5.350 s | 96 | 33 | 15.89 % | 10.63 % | 0 % |
| 4 | modelagem | 526 ms | 5.850 s | 64 | 28 | 8.3 % | 3.42 % | 0 % |
| 5 | arquitetura | 566 ms | 5.980 s | 83 | 38 | 6.71 % | 1.86 % | 0 % |
| 6 | massa | 523 ms | 5.350 s | 53 | 7 | 14.81 % | 10.62 % | 0 % |
| 7 | consultas | 550 ms | 6.050 s | 195 | 84 | 9.88 % | 4.03 % | 0 % |
| 8 | preagregacao | 635 ms | 5.200 s | 863 | 81 | 12.59 % | 7.6 % | 0 % |
| 9 | metodologia | 545 ms | 5.650 s | 72 | 4 | 6.9 % | 4.58 % | 0 % |
| 10 | e1e3 | 519 ms | 3.500 s | 51 | 0 | 4 % | 2.82 % | 0 % |
| 11 | e4 | 539 ms | 4.400 s | 28 | 0 | 5.21 % | 3.86 % | 0 % |
| 12 | e5e6 | 546 ms | 4.800 s | 53 | 0 | 11.4 % | 6.37 % | 0 % |
| 13 | consistencia | 533 ms | 6.500 s | 51 | 20 | 7.85 % | 5.89 % | 0 % |
| 14 | demo | 499 ms | 4.800 s | 28 | 0 | 13.81 % | 1.96 % | 0.01 % |
| 15 | conclusao | 544 ms | 4.000 s | 29 | 0 | 10.1 % | 5.25 % | 0 % |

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

Os valores das campanhas históricas vêm de `src/data/resultados.json` (gerado de `benchmarks/results/` e `data/bulk/` sem
executar nada). Os contadores animados terminam no valor do arquivo e o PDF mostra só os valores finais.
O 53,83× (Windows) e o 113,54× (Arch) aparecem separados, cada um com seu ambiente. Latência HTTP, DB Time,
throughput e as fronteiras do E5 (psql × Server-Timing) estão rotuladas. Os benchmarks são da versão
histórica, anterior ao schema 003, e o slide 13 diz isso.

## Verificação de encerramento

- **Captura de 5 M do dashboard:** em 03/12, a ação Conferir massa retornou 5.000.000 nos dois bancos. A comparação do painel retornou resultado idêntico. Imagem em `src/assets/capturas/visao-geral.png`.
- **Ensaio reduzido da versão final:** confirmado pelos registros recuperados em `evidencias/ensaio-release.txt`.
- O teste de recuperação usou UUIDs sintéticos próprios. A simulação estrita posterior registrou zero diferenças e zero intenções pendentes.
- [Matriz de conformidade e fontes](CONFORMIDADE.md).
