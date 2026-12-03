# CyberGuard — Signal & Structure · identidade visual

A identidade parte de uma ideia: **dado estruturado (Structure) com uma linha narrativa que o
atravessa (Signal)**. É técnica e objetiva: o slide é sobretudo visual e animado; o texto de apoio fica
nas notas. Os tokens de cor e fonte estão em `src/styles/tokens.css`; a escala tipográfica e as classes
das cenas animadas, em `src/v2/deck.css`. (A versão anterior, com fragmentos e slides Paper, usa
`src/styles/deck.css`; seu documento está em `referencia-15-v1/IDENTIDADE_15_v1.md`.)

## Paleta

| Token | Valor | Papel | Contraste |
| --- | --- | --- | --- |
| `--carbon` | `#101820` | fundo principal (slides escuros) | — |
| `--ink` | `#f1f5f9` | texto sobre Carbon | 16,3:1 |
| `--slate-2` | `#8796a5` | texto secundário, fontes | 5,9:1 |
| `--signal` | `#e7b45a` | destaques, caminho da consulta, razões; **nunca** representa um banco | — |
| `--pg` | `#9085e9` | PostgreSQL | 5,7:1 |
| `--cs` | `#1aa8b9` | Cassandra | 6,3:1 |
| `--alert` / `--ok` | `#e36d70` / `#5cc28f` | estado (sempre com ícone ou rótulo) | — |

O tom do Cassandra foi ajustado de `#08a6b9` (dashboard) para `#1aa8b9` para manter o contraste e a
separação do roxo do PostgreSQL. Validador de paleta: ΔE 8,1 sob simulação de daltonismo e 16,5 em visão
normal. A cor nunca identifica sozinha: o **PostgreSQL é um círculo ●** e o **Cassandra, um losango ◆**,
em legendas, gráficos e rótulos.

## Tipografia (quadro de 1920 × 1080)

| Uso | Fonte | Tamanho |
| --- | --- | --- |
| Título da capa | Space Grotesk 600 | 156 px |
| Título de slide | Space Grotesk 600 | 76 px |
| Subtítulo (contexto: consulta, massa, ambiente) | Inter | 42 px |
| Números-chave (razões, latências, contagens) | Space Grotesk | 92–150 px |
| Texto principal e rótulos de diagrama | Inter / Space Grotesk | 34–44 px |
| Rótulos de gráfico e legendas | Inter | 28–32 px |
| IDs, nomes de tabela e índice | IBM Plex Mono 500 | 28–32 px |

Mínimo medido na auditoria: 28 px no quadro (19,9 px na tela em 1366 × 768). As fontes são empacotadas
(`@fontsource`) e funcionam offline.

## Quatro camadas de informação

1. **Título** — o nome técnico da etapa (fixado pelo roteiro de 15 slides); a conclusão fica no
   número-chave ou na anotação.
2. **Evidência** — gráfico ou diagrama desenhado dos resultados versionados.
3. **Anotação** — âmbar (Signal), aparece durante a animação e aponta o que olhar (o caminho na B-tree,
   a razão entre medianas, o contador que deixou de ser incrementado).
4. **Fonte** — fica nas notas de cada slide (linha "Fontes:"); o slide não tem rodapé, título pequeno
   nem número. Quando o contexto importa (ex.: "Windows, 5 M"), ele vai no rótulo do próprio gráfico.

## Padrões de diagrama

- Quadro fixo de 1920 × 1080; conteúdo de x = 100 a 1820 px; título no topo, sem rodapé.
- Linhas de 2–4 px, cantos de 4–10 px, grade e eixos recessivos; escala logarítmica rotulada em potências
  de 10 e sempre declarada no subtítulo ou no eixo; E4 em escala linear, porque o crescimento é o ponto.
- Quando os dois bancos aparecem juntos, PostgreSQL fica à esquerda ou em cima e Cassandra à direita ou embaixo.
- Poucas caixas: caixas só para entidades (tabelas, serviços, estados); o resto é texto solto e forma.

## Movimento

- Cada slide tem uma sequência de 3–6 s que começa sozinha ao entrar, sem clique, e mostra uma
  transformação real: partículas percorrem as conexões, a consulta desce a árvore, barras crescem a partir
  do zero até o valor medido, contadores contam até o número do resultado.
- A sequência para no estado final e nunca avança o slide. Sair cancela; voltar reinicia; `R` repete.
- Curvas: `cubic-bezier(.22,.61,.36,1)` para entradas, `cubic-bezier(.65,0,.35,1)` para trajetos;
  escalonamento de 25–210 ms entre elementos irmãos. Transição entre slides: fade rápido.
- Propriedades animadas: `opacity`, `translate`, `scale` (com `transform-box: fill-box`) e traço de SVG
  (`stroke-dashoffset`). Nada que mude o layout.
- O estado final é o DOM estático: PDF, visão geral e `prefers-reduced-motion` (ou `?motion=reduced`)
  mostram só ele, sem transição.
- Números animados são só contagem até o valor real; nenhum valor intermediário é apresentado como dado.
