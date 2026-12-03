# CyberGuard — Signal & Structure · identidade visual

A identidade parte de uma ideia: **dado estruturado (Structure) com uma linha narrativa que o
atravessa (Signal)**. É editorial e técnica, não um template genérico. Os tokens estão em
`src/styles/tokens.css`; o layout e os componentes, em `src/styles/deck.css`.

## Paleta

| Token | Valor | Papel | Contraste |
| --- | --- | --- | --- |
| `--carbon` | `#101820` | fundo principal (slides escuros) | — |
| `--paper` | `#f1f5f9` | fundo dos slides de virada (claros) | — |
| `--ink` | `#f1f5f9` | texto sobre Carbon | 16,3:1 |
| `--slate-2` | `#8796a5` | texto secundário, fontes | 5,9:1 |
| `--signal` | `#e7b45a` | anotações e fio narrativo; **nunca** representa um banco | — |
| `--signal-on-paper` | `#8c5a0a` | âmbar escurecido para uso sobre Paper | 5,35:1 (o âmbar claro daria 1,7:1) |
| `--pg` | `#9085e9` | PostgreSQL | 5,7:1 |
| `--cs` | `#1aa8b9` | Cassandra | 6,3:1 |
| `--alert` / `--ok` | `#e36d70` / `#5cc28f` | estado (sempre com ícone ou rótulo) | — |

O tom do Cassandra foi ajustado de `#08a6b9` (dashboard) para `#1aa8b9` para manter o contraste e a
separação do roxo do PostgreSQL. Validador de paleta: ΔE 8,1 sob simulação de daltonismo e 16,5 em visão
normal. A cor nunca identifica sozinha: o **PostgreSQL é um círculo ●** e o **Cassandra, um losango ◆**,
em legendas, gráficos e rótulos.

## Tipografia

| Uso | Fonte | Tamanho |
| --- | --- | --- |
| Títulos e números de destaque | Space Grotesk | 112 px (hero) · títulos de slide |
| Texto corrido | Inter | 36 (lead) · 30 (corpo) · 25 (apoio) |
| Código, IDs, unidades, fontes | IBM Plex Mono | 20 (referência) |

Mínimo medido na auditoria: 18 px (marcas de eixo dos gráficos). As fontes são empacotadas
(`@fontsource`) e funcionam offline.

## Quatro camadas de informação

1. **Afirmação** — o título do slide diz a conclusão, não o tema.
2. **Evidência** — gráfico ou diagrama desenhado dos resultados versionados.
3. **Anotação** — âmbar (Signal), aparece por fragmento e aponta o que olhar.
4. **Fonte** — fica nas notas de cada slide (linha "Fontes:"); o slide não tem rodapé, título pequeno
   nem número. Quando o contexto importa (ex.: "Windows, 5 M"), ele vai no rótulo do próprio gráfico.

## Padrões de diagrama e movimento

- Quadro fixo de 1920 × 1080, margens de 120 px nas laterais, 92 px no topo e 84 px na base.
- Linhas de 2 px, cantos de 4 px, grade e eixos recessivos; escala logarítmica rotulada só em potências
  de 10 quando a década é estreita.
- Fragmentos revelam um argumento por clique; Auto-Animate liga paradigmas → modelagem e E1–E3 → E4.
- Transição de 520 ms (`cubic-bezier(.22,.61,.36,1)`); com `prefers-reduced-motion` ou `?motion=reduced`,
  não há transições nem Auto-Animate.
- Slides Paper marcam viradas da narrativa; neles, âmbar, ênfase e avisos usam `--signal-on-paper`.
