# CyberGuard · documento de apoio à apresentação

Material que saiu dos slides na versão oral de 15 slides. Use para perguntas da banca. Os números
detalhados (tabelas completas, esquemas, código) estão na versão técnica de 57 slides:
`referencia-57/CyberGuard_Tecnico_57.html` (abre offline) e `referencia-57/CyberGuard_Tecnico_57.pdf`.

## Onde está cada critério de avaliação

| Critério (peso) | Slides da versão oral | Evidência no repositório |
| --- | --- | --- |
| Pesquisa (1,0) | 2, 3 | docs/entregas/10-11-pesquisa-cassandra.md |
| Comparação técnica (1,5) | 3, 4, 7, 8, 13, 15 | docs/entregas/17-11-vantagens-problema-modelagem.md · docs/consistency.md |
| Modelagem, implementação e CRUD (1,0) | 4, 5 | database/ · backend/ · scripts/validation/test_integration.py |
| Massa, carga e documentação (1,0) | 6 | data/bulk/ · docs/bulk-load.md · docs/entregas/19-11-massa-carga-dados.md |
| Experimentos e vantagem NoSQL (2,0) | 9, 10, 11, 12 | benchmarks/results/ · docs/benchmark-methodology.md |
| Dashboard real, filtros e tempos (2,5) | 14 (ao vivo) | frontend/ · docs/apresentacao/roteiro-demo.md |
| Apresentação e justificativa (1,0) | 1, 15 | este diretório |

Requisitos R01–R15 em docs/requirements.md. R06: mínimo de 1 M atendido com 5 M validados.
R09: 30 medições por operação (mínimo 10). R14: comparação ao vivo do painel agregado (slide 14, item 04).

## Perguntas prováveis

**O anel de seis nós do slide 2 é o ambiente medido?** Não. É a arquitetura conceitual do Cassandra
(RF = 3), rotulada como tal no slide. O laboratório tem um único nó, com RF = 1: não medimos replicação,
escalabilidade horizontal nem tolerância a falhas.

**Os números que aparecem contando nas animações são medidos?** Só o valor final. A contagem parte de 0
(ou de 1×) e para no valor de `resultados.json`; o PDF mostra apenas esses valores finais.

**O 53,83× não é injusto com o PostgreSQL?** Mede pré-agregação contra agregação na leitura, a modelagem
idiomática de cada um. O PostgreSQL recebeu índice de cobertura, estatísticas atualizadas e o SQL mais
rápido testado (`date_bin`); o E5 mostra que, com view materializada, ele lê na mesma ordem de grandeza.

**Por que 113× no Arch e 54× na Windows?** Ambientes diferentes (hardware, sistema, VM do Docker Desktop,
bateria). Não isolamos a causa; comparamos bancos só dentro de cada ambiente.

**Com três nós, o Cassandra ganharia nas buscas por chave?** Não medimos. A leitura canônica por
resultado continuaria existindo; a distribuição muda capacidade e disponibilidade, não esse trabalho.

**Por que não copiar o conteúdo nas projeções?** Cada UPDATE viraria 3–4 escritas e exigiria
convergência entre cópias. Escolhemos menos amplificação e conteúdo sempre atual, pagando uma leitura extra.

**E 20 milhões?** Campanha incompleta no Arch: checkpoint de 17.409.000 no PostgreSQL e 20.000.000 no
Cassandra, sem validação conjunta nem benchmark. Não entra na comparação.

**Logged batch não é uma transação?** Garante que as mutações serão aplicadas, mas não isola leituras
entre partições. Por isso o estado `pending` esconde o evento até a ativação.

**Por que UUID v4 e não timeuuid?** O mesmo desempate (`occurred_at`, `event_id`) funciona nos dois
bancos, e o cliente pode repetir um CREATE com o mesmo ID.

**Por que mediana e cache quente?** A mediana resiste a picos de GC e autovacuum. Cache frio exigiria
esvaziar o cache do SO da VM, procedimento destrutivo no ambiente; está declarado como limitação.

**Usaram ALLOW FILTERING?** Nunca. Toda consulta informa a chave de partição completa.

**E as hot partitions?** A maior partição medida em 5 M (`events_by_device_day`) tem cerca de 59 mil
linhas, abaixo do limiar de revisão do projeto (~100 mil chaves ou 50 MiB). Num cenário mais concentrado,
a saída seria bucket horário ou shard derivado do UUID.

**Quanto custa a proteção do rollup?** Pela leitura do código, o CREATE passa de 2 para 4 operações
condicionais (LWT/Paxos) e o painel faz uma leitura extra por dia. Os benchmarks apresentados mediram a
versão histórica, anterior ao schema 003; o ensaio reduzido da versão final não tem resultado versionado.

**Por que o Cassandra subiu de 6 para 8 ms no painel entre 1 M e 5 M?** Está dentro do ruído entre
execuções (até ±40%, medido com a réplica de 2 M); no banco, 3,1 → 4,4 ms.

## Conteúdo transferido para as notas

Código SQL/CQL dos esquemas, ciclo de vida LWT, otimização N+1, perfis da massa, partições medidas,
ambientes e cache, tabelas completas por operação e volume: notas dos slides 2–13 (`ROTEIRO.md`) e versão
técnica (`referencia-57/`).
