# CyberGuard · Roteiro dos apresentadores

> Gerado de `index.html` por `npm run notes`. Não edite à mão: edite as notas e regenere.
> Numeração = número do slide na tela (horizontal.vertical). Slides verticais (↓) são aprofundamentos opcionais.

## 1 · Os mesmos dados.Duas arquiteturas.Diferentes respostas.

**⏱ 0:00–0:30 · Pedro.** Apresentem-se, digam o paradigma sorteado (orientado a colunas) e o par comparado: Apache Cassandra 5 e PostgreSQL 17. 

Aponte o desenho: à esquerda do ponto âmbar, os eventos são os mesmos; à direita, cada banco os guarda de um jeito, linhas e índices num, partições e contadores no outro. 

Frase de abertura: "Carregamos exatamente os mesmos cinco milhões de eventos em dois bancos muito diferentes. A pergunta não é qual banco é melhor. É por que o mesmo dado produz respostas tão diferentes dependendo da pergunta."

## 2 · Segunda-feira, 9h. O analista do SOC pergunta: o que aconteceu nesta semana?

**⏱ 0:30–1:30 · Pedro.** Um SOC (centro de operações de segurança) recebe eventos o tempo todo: firewalls, VPN, IDS, servidores. O número em âmbar é real: os eventos que caem na semana do painel com 5 milhões na base. 

[CLIQUE 1] O analista quer a visão do todo: contagens. [CLIQUE 2] E depois o detalhe: o histórico de um sensor, um IP de campanha, os alertas de uma severidade, o conteúdo de um evento. Essas perguntas cortam os mesmos dados de jeitos diferentes; um único arranjo físico não favorece todas. 

[CLIQUE 3] O compromisso: três hipóteses escritas antes de medir. No fim dizemos quais se sustentaram. A comparação é justa por construção: mesma API, mesma requisição, só muda `/api/{postgresql|cassandra}`, e os dois bancos precisam devolver o mesmo JSON. 

Fontes: Janela e volume: benchmarks/results/summary.json (Windows, 5 M, overview_7d) · docs/requirements.md · docs/benchmark-methodology.md (hipóteses)

## 3 · Um modelo pergunta o que os dados são. O outro, como serão lidos.

**⏱ 1:30–2:30 · Paulo.** [CLIQUE 1] No relacional, o modelo nasce das entidades. O banco garante integridade e o planejador escolhe, a cada consulta, como usar os índices B-tree. Por isso aceita perguntas que ninguém previu. 

[CLIQUE 2] No wide-column, o modelo nasce das consultas. A chave de partição vira um token (hash) que decide em qual nó a partição mora; dentro dela, as linhas ficam ordenadas pelas colunas de clustering. Outra pergunta exige outra tabela: desnormalização. 

[CLIQUE 3] Vantagens e limitações de cada um. [CLIQUE 4] Ressalva honesta: o Cassandra foi desenhado para um anel de nós, sem mestre, com consistência ajustável (ONE, QUORUM, LWT via Paxos). Medimos um nó só, com RF 1; nada aqui fala de cluster. 

Se perguntarem sobre a pesquisa: modelo de dados do Bigtable (2006), distribuição do Dynamo (2007), criado no Facebook, Apache License 2.0. Casos públicos: Apple, Netflix, Uber; o Discord migrou para ScyllaDB. 

Fontes: docs/entregas/10-11-pesquisa-cassandra.md · docs/entregas/17-11-vantagens-problema-modelagem.md · docs/architecture.md (Um nó Cassandra)

## 4 · O mesmo evento vira estruturas diferentes.

**⏱ 2:30–3:30 · Paulo.** [Auto-Animate: os nomes dos dois bancos descem para o topo das colunas.] À esquerda, o contrato do evento: campos brancos são identidade e roteamento, imutáveis; os âmbar são conteúdo, alterado só com revisão esperada. 

[CLIQUE 1] PostgreSQL: o evento existe uma vez; `event_registry` reserva o UUID para sempre, inclusive após DELETE. Quatro índices, um por padrão de acesso, e um de cobertura para o painel: ele contém categoria e severidade, então a agregação lê só o índice. 

[CLIQUE 2] Cassandra: uma tabela canônica por UUID e uma tabela por pergunta. K é a chave de partição; C, as de clustering, na ordem da resposta. A tabela de contadores é a resposta do painel escrita pronta. 

[CLIQUE 3] Decisão central: projeções guardam só chaves imutáveis. Se copiássemos o conteúdo, cada UPDATE viraria 3 ou 4 escritas e poderia divergir. O preço: uma leitura extra por resultado, que aparece no slide de busca. 3N + A: canônico, dispositivo, IP e A alertas. 

Perguntas prováveis: "Por que UUID v4?" O desempate (occurred_at, event_id) funciona nos dois bancos e o cliente pode repetir um CREATE. "Por que outcome não é dimensão do contador?" É mutável; um PUT teria de mover a contagem. 

Fontes: database/postgresql/001–002 · database/cassandra/001–003 · **K** partition key · **C** clustering key · docs/data-model.md

## 5 · Da geração à tela: cada peça tem uma única responsabilidade.

**⏱ 3:30–4:30 · Pedro.** Construa o diagrama clique a clique. 

[CLIQUE 1] Python gera a massa de forma determinística, carrega pela API (sem atalho no banco), valida e roda os benchmarks; o executor experimental fica fora da API para não misturar medição com consulta de negócio. 

[CLIQUE 2] A API em Rust (Axum + Tokio) é um monólito modular: domain valida antes de qualquer I/O, analytics define o mesmo contrato para os dois bancos, storage tem um adaptador por banco. O cabeçalho Server-Timing devolve o tempo do adaptador: nossa segunda régua. 

[CLIQUE 3] No PostgreSQL, toda escrita é uma transação. No Cassandra, o ciclo de vida usa LWT e logged batch: pending reserva o UUID, as projeções são gravadas, active torna visível; DELETE passa por deleting e deleted. Logged batch garante aplicação, mas não isola leituras como transação SQL; por isso pending fica invisível e o READ responde 503. 

[CLIQUE 4] O dashboard consulta a mesma API; o navegador nunca recebe credenciais. [CLIQUE 5] CRUD idêntico nos dois bancos, com revisão esperada e UUID reservado após o DELETE. Cada requisição escolhe um banco; não há escrita dupla nem transação entre bancos. 

Fontes: docs/architecture.md · backend/src/{api,domain,analytics,storage} · README.md (API) · scripts/validation/test_integration.py

## 6 · Reprodutível antes de ser grande.

**⏱ 4:30–5:20 · Pedro.** O ponto não é o tamanho, é poder reproduzir: qualquer volume é refeito byte a byte a partir da seed; o repositório guarda só o manifesto com hashes por bloco. UUID v4 derivado de SHA-256 em modo contador. Ruído de fundo com perfil horário e de dia útil, popularidade Zipf, e campanhas (força bruta, varredura, credential stuffing, exfiltração, beaconing) que geram os picos do painel. Só faixas de IP privadas e de documentação; nenhum dado pessoal. 

[CLIQUE 1] Marcos validados: 1, 2, 3, 4 e 5 milhões nos dois bancos, cada um com 22 de 22 verificações (conteúdo, chaves de cada projeção, duplicação, estados). [CLIQUE 2] A tentativa de 20 milhões no Arch ficou incompleta: o PostgreSQL parou num checkpoint de 17.409.000, o Cassandra registrou 20.000.000; sem validação conjunta nem benchmark. Não é volume comparativo. 

[CLIQUE 3] O que vale: 5.000.024 eventos em cada banco, 22/22 e 10.101 células do contador iguais, célula a célula, à agregação independente do PostgreSQL. Armazenamento: os números estão aqui como documentação; SSTables comprimidas medidas com du contra o tamanho do banco PostgreSQL com cinco índices. Partições: a maior tem cerca de 59 mil linhas, abaixo do limiar de revisão; por isso não criamos buckets horários. 

Fontes: data/bulk/cyberguard-bulk-v1.manifest-5000000.json · data/bulk/reports/validate-*, rollup-check-*, load-*-20000000-* · docs/bulk-load.md

## 7 · Encontrar rapidamente não significa responder rapidamente.

**⏱ 5:20–6:20 · Paulo.** A mesma consulta Q1 nos dois bancos: os eventos de um sensor, do mais recente ao mais antigo, página de 100. 

[CLIQUES 1–3] PostgreSQL: o índice tem a mesma ordem da consulta (dispositivo, tempo desc, id desc). O planejador desce a árvore, percorre o intervalo já ordenado e para no LIMIT (página + 1 para o cursor). As linhas completas saem numa consulta. 

[CLIQUES 4–7] Cassandra: localizar é barato, a partição já está ordenada. Mas a projeção guarda só chaves: para cada candidato, uma leitura em events_by_id, 32 em paralelo, e depois o filtro de estado. É o preço da decisão de modelagem do slide 4. 

[CLIQUE 8] Por isso o PostgreSQL venceu as buscas individuais e paginadas. Histórico: na primeira versão essas leituras eram sequenciais (N+1); com concorrência 32, as páginas caíram de 26–43 ms para 7–11 ms em 1 M, e o PostgreSQL continuou na frente. Desnormalizar o conteúdo nas projeções eliminaria a leitura extra, mas amplificaria cada UPDATE. 

Fontes: Campanha Windows, 5 M, q1_device_hot_page (30 medições, Server-Timing e HTTP) · docs/query-patterns.md · backend/src/storage/cassandra.rs

## 8 · E se parte da resposta já estivesse calculada?

**⏱ 6:20–7:10 · Paulo.** O coração do trabalho. [CLIQUE 1] O que o PostgreSQL percorre: cada quadradinho são cerca de 486 entradas de índice; mais de 1,2 milhão para uma semana. Mesmo lendo só o índice de cobertura (index-only scan), o trabalho cresce com os eventos. O SQL usa `date_bin('1 hour', …)`, a mais rápida de três expressões testadas com EXPLAIN ANALYZE. 

[CLIQUE 2] O Cassandra: sete partições, uma por dia, cada uma com no máximo 24 horas × 15 combinações de categoria e severidade: até 2.520 contadores, que não crescem com a base. Cada escrita ativa soma +1 (`UPDATE … SET events = events + 1`) e a exclusão subtrai 1. 

[CLIQUE 3] Centenas de milissegundos contra poucos milissegundos. Ressalva obrigatória: os dois não fazem o mesmo trabalho. Medimos o benefício de pré-agregar na escrita, não um motor mais rápido. 

Fontes: Campanha Windows, 5 M, overview_7d (Server-Timing, mediana de 30) · events_time_cover_idx × event_counts_by_day · docs/query-patterns.md

## 9 · Medir também é uma decisão de projeto.

**⏱ 7:10–8:00 · Pedro.** [CLIQUE 1] O Cassandra roda na JVM e leva centenas de operações para estabilizar: 30 passadas descartadas e 5 aquecimentos antes de medir. [CLIQUE 2] 30 medições por operação e banco (o mínimo exigido é 10), em pares alternados: se a máquina esquentar, os dois lados sofrem igual. [CLIQUE 3] Uma operação só conta se os dois bancos devolverem o mesmo hash de JSON em todos os pares; aconteceu em todas. 

[CLIQUE 4] Duas réguas: a latência HTTP é a experiência; o DB Time (Server-Timing) isola o banco. O controle E5 usa uma terceira, psql \timing. [CLIQUE 5] Mediana porque 30 amostras de latência têm cauda longa; IQR como critério de robustez; throughput para concorrência; speedup porque valores absolutos variam 10–35% entre execuções e a razão não. 

Antes de cada volume: validação integral, conferência do rollup, VACUUM (ANALYZE) e zero compactações pendentes. Cache quente em todas as medições (acertos registrados); cache frio exigiria um procedimento destrutivo na VM. Duas campanhas, nunca misturadas: Windows (23–24/11, Docker Desktop, na bateria) e Arch Linux (01/12). 

Fontes: docs/benchmark-methodology.md (Protocolo; Estabilidade entre execuções) · benchmarks/run_benchmarks.py · benchmarks/run_scale_point.py

## 10 · Na busca por chave e nas páginas, o PostgreSQL venceu todas.

**⏱ 8:00–8:50 · Pedro.** Começamos pelo caso favorável ao relacional, para mostrar que não escondemos resultado. Seis operações: READ por UUID, Q1 com uma e com dez páginas, Q1 de dispositivo pouco ativo, Q2 e Q3. 

O PostgreSQL venceu todas, de 1,3 a 2,6 vezes. No READ por UUID, a diferença existe na mediana, mas os intervalos interquartis se sobrepõem: marcamos com asterisco e não chamamos de robusta. 

[CLIQUE] No Arch Linux, ambiente diferente, o vencedor foi o mesmo nas seis. H1 sustentada. Transição: "E agora o painel, onde a hipótese era o contrário." 

Fontes: 20261124T095108Z-main · mediana HTTP de 30 · * READ por UUID: intervalos interquartis se sobrepõem (diferença não robusta) · resposta idêntica em todas

## 11 · A vantagem do painel cresce com a massa, porque só um lado agrega.

**⏱ 8:50–9:50 · Pedro.** Eixo horizontal: tamanho da base; abaixo de cada marco, quantos eventos caem na semana do painel. 

[CLIQUE 1] Cassandra praticamente plano: lê os mesmos até 2.520 contadores em 1, 2 ou 5 milhões. [CLIQUE 2] PostgreSQL cresce com a massa, porque agrega cada evento da janela. [CLIQUE 3] Razões: 14,8× em 1 M, 21,9× em 2 M. No banco: de 88 para 450 ms no PostgreSQL; de 3,1 para 4,4 ms no Cassandra. 

[CLIQUE 4] [PAUSA] Em 5 milhões, Windows: 53,83×. Uma réplica no mesmo volume deu 52,05×. [CLIQUE 5] Na campanha Arch Linux, outro hardware e sem a VM do Docker Desktop: 113,54× no mesmo painel (1 dia: 35,55×; só alertas: 68,65×). Não explicamos a diferença entre 53 e 113: os ambientes diferem em hardware, sistema e virtualização; qualquer causa seria hipótese. 

[CLIQUE 6] A ressalva, com a mesma ênfase: isso mede a pré-agregação num nó, não todas as consultas nem um cluster. Entre 1 M e 5 M, só a agregação do PostgreSQL saiu da faixa de ruído (±40% entre execuções); as buscas por chave ficaram estáveis nos dois bancos. 

Fontes: 20261123T193439Z-main (1 M) · 20261123T201831Z-main (2 M) · 20261124T095108Z-main (5 M) · réplica 20261124T095430Z-main · Arch 20261201T213602Z-main

## 12 · Pré-agregar tem preço. Na escrita, pesa a durabilidade.

**⏱ 9:50–10:50 · Paulo.** E5 impede a conclusão errada: o PostgreSQL perde porque é lento, ou porque comparamos agregação com pré-agregação? [CLIQUE 1] Com uma view materializada das mesmas células, ele lê o painel em pouco mais de 1 ms. Mas cada REFRESH recalcula tudo e cresceu com a tabela (360 → 640 → 1.692 ms em 1, 2 e 5 M), e entre refreshes o painel fica defasado. Cuidado: o E5 é medido com psql, sem driver nem HTTP; não compare 1,25 com 4,44 como se fossem a mesma régua. 

E6: oito clientes criam, atualizam e excluem cem eventos novos por rodada; ao final, o painel daquela janela volta a zero nos dois bancos. [Primeiro grupo] Na configuração padrão, o Cassandra é mais rápido nas três operações. Mas o PostgreSQL confirma depois do fsync do WAL e o Cassandra antes do fsync periódico do commitlog. [CLIQUE 2] Igualando a política (PG synchronous_commit=off), o PostgreSQL vence as três. As janelas de perda continuam diferentes: cerca de 0,6 s no PG contra até 10 s no CS. 

[CLIQUE 3] No Arch, mesmo no padrão, o PostgreSQL venceu CREATE e DELETE. Conclusão: na escrita, a durabilidade pesa mais que o modelo; o CREATE do Cassandra ainda paga duas LWT, um batch e o contador. Throughput (ops/s) na coluna da direita. 

Fontes: 20261124T095108Z-main (pg_control; E6 padrão) · 20261124T095354Z-durability (PG synchronous_commit=off) · Arch 20261201T213602Z-main e -213757Z-durability · 10 rodadas × 100 eventos

## 13 · Uma resposta rápida também precisa estar certa.

**⏱ 10:50–12:00 · Paulo.** Não é uma lista de bugs: é a consequência direta da decisão que nos deu o 53×. Linha de cima: o CREATE histórico ativa o evento por LWT e só depois incrementa o contador. 

[CLIQUE 1] Se a API cair entre esses passos, o evento existe e o painel fica com um a menos. Contador não é idempotente: repetir poderia contar duas vezes. [CLIQUE 2] Não é teórico: as conferências acharam o contador abaixo da verdade em 3 M, 4 M e no Arch em 5 M (35 eventos em 32 células). Tudo foi reconciliado antes de qualquer medição, por isso os benchmarks valem. 

[CLIQUE 3] A versão final grava antes uma intenção durável por dia e UUID, ativa, incrementa sem retry automático e só apaga a intenção depois do +1 confirmado. Se sobrar intenção, o painel daquele dia responde 503 em vez de um número possivelmente errado: troca disponibilidade por exatidão. A reconciliação, com a API ociosa, recalcula as células e remove as intenções. test_recovery.py injeta uma intenção sintética e confirma o 503. 

[CLIQUE 4] O preço: o dobro de operações condicionais no CREATE e uma leitura extra por dia no painel. E a honestidade metodológica: todos os números mostrados mediram a versão histórica (commits anteriores ao schema 003). O ensaio reduzido da versão final não tem resultado versionado no repositório, então aparece como não verificado. Não é transação distribuída: é detecção durável mais bloqueio do resultado suspeito. 

Fontes: docs/consistency.md (Rollup do painel; Proteção após falhas) · data/bulk/reports/rollup-reconcile-* · database/cassandra/003_rollup_guard.cql · scripts/validation/test_recovery.py

## 14 · Agora, o sistema real.

**⏱ 12:00–16:00 · Paulo apresenta, Pedro conduz o computador.** Antes da aula: ligar na tomada, subir bancos e API, aquecer (painel duas vezes na Comparação e Q1 uma vez). Na primeira consulta fria do painel no PostgreSQL em 5 M, repita uma vez se passar do prazo. Roteiro completo: docs/apresentacao/roteiro-demo.md. 

[01] Visão geral (Cassandra), semana 26/10–01/11: totais e o pico de 27/10 às 09h (campanha de varredura). Filtro Alerta + severidade 5; volte para Todas. [02] Troque para PostgreSQL: números idênticos, tempo maior no painel. [03] Investigação Q2 com 2001:db8:bad:4::6: página, Próxima (cursor), READ de um evento; troque a fonte. [04] Comparação · Painel agregado (requisito R14, nunca cortar): 10 repetições, selo de resultado idêntico, Cassandra mais rápido; depois Q1, PostgreSQL vence. [05] Benchmarks: comparação entre volumes, Windows e Arch separados. 

Se a demonstração falhar: use a imagem ao lado e diga que é uma captura de 23/11 com 2 M, não a tela ao vivo nem a massa de 5 M; os resultados medidos estão nos slides 10–12.

## 15 · Os mesmos dados. Duas arquiteturas. Respostas diferentes, porque as perguntas são diferentes.

**⏱ 16:00–20:00 · Pedro e Paulo.** O título da abertura volta, completo. Retome a pergunta do início com o mesmo fluxo de eventos, agora anotado. 

Pedro: o PostgreSQL foi superior nas buscas por chave e páginas ordenadas (1,29× a 2,58× na Windows, 5 M), nas escritas quando os dois confirmam antes do fsync, e oferece agregado sempre exato, SQL ad hoc e transações. Custo: a agregação na leitura cresce com a massa; a view materializada exige REFRESH completo. 

Paulo: o Cassandra foi superior no painel pré-agregado, 53,83× (Windows) e 113,54× (Arch) em 5 M, com leitura que não cresce com a massa, e nas escritas da configuração padrão da Windows, com durabilidade diferente. Distribuição e alta disponibilidade são características da arquitetura, não medidas aqui. Custo: uma tabela por pergunta, 3N + A linhas, leitura canônica por resultado e contadores que exigem proteção. 

[CLIQUE 1] Limitações, só os títulos: um nó; memória 5 GiB × 2 GiB e tudo na mesma máquina (Windows na bateria); cache quente; massa sintética com janela fixa; db_ms com drivers diferentes e E5 via psql; campanhas anteriores à intenção durável, e 20 M incompleto fora da comparação. 

Frase final: "Não medimos qual banco é melhor. Medimos o preço de cada resposta. Escolha pelo padrão de acesso, pela consistência exigida e pelo crescimento, não por 'NoSQL é mais rápido'." Abra para perguntas; respostas preparadas em APOIO.md e a versão técnica completa em referencia-57/. 

Fontes: Síntese dos slides 10–13 · H1, H2 e H3 sustentadas nos dois ambientes (H3 com escrita dependente do ambiente) · docs/benchmark-methodology.md (Limitações)

