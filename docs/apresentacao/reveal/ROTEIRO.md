# CyberGuard · Roteiro dos apresentadores

> Gerado de `index.html` por `npm run notes`. Não edite à mão: edite as notas e regenere.
> 15 slides, sem verticais. Cada slide tem uma animação de 3–6 s que começa sozinha ao entrar e para no estado final;
> [Animação] marca o trecho a narrar enquanto ela roda. A tecla R repete a animação; não há avanço automático.

## 1 · CyberGuard

**⏱ 0:00–0:40 · Pedro.** Apresentação da dupla e do tema: o paradigma sorteado foi o orientado a colunas (wide-column), representado pelo Apache Cassandra 5.0.9, comparado ao PostgreSQL 17.11. 

A animação mostra a proposta do trabalho: os mesmos eventos entram nos dois bancos e são organizados de formas diferentes, linhas e índices B-tree no PostgreSQL, partições e contadores no Cassandra. 

Roteiro em uma frase: primeiro o Cassandra e o paradigma; depois modelagem e implementação; em seguida a metodologia, os resultados (E1 a E6) e a demonstração do sistema.

## 2 · O que é o Apache Cassandra?

**⏱ 0:40–2:10 · Paulo.** O Cassandra nasceu no Facebook em 2008, para a busca na caixa de entrada, e é projeto de topo da projeto Apache de topo desde 2010. Combina duas ideias publicadas: do Bigtable (Google, 2006) vem o modelo de dados, um mapa ordenado de linhas e colunas, e o armazenamento LSM (commit log, memtable e SSTables imutáveis); do Dynamo (Amazon, 2007) vem a distribuição sem mestre, por hashing consistente, com replicação configurável. 

[Animação] Os nós formam um anel; cada nó responde por faixas de tokens. O protocolo gossip espalha o estado entre eles. Quando um registro chega, o particionador Murmur3 transforma a partition key, aqui (device_id, event_date), num token. Qualquer nó pode ser o coordenador: ele encaminha a escrita ao nó dono daquela faixa e às réplicas seguintes do anel. Com RF = 3, três nós guardam o dado. 

Consistência ajustável por operação: ONE, QUORUM, ALL. Com R + W maior que RF, os conjuntos de réplicas de leitura e escrita se sobrepõem. Lightweight transactions (LWT, Paxos) dão linearizabilidade em uma partição, com mais rodadas de rede. 

Deixe claro: o desenho é conceitual. O laboratório tem um único nó Cassandra, com RF = 1; não medimos replicação, escalabilidade horizontal nem tolerância a falhas. 

Fontes: docs/entregas/10-11-pesquisa-cassandra.md · docs/architecture.md (Um nó Cassandra).

## 3 · Cassandra × PostgreSQL

**⏱ 2:10–3:20 · Pedro.** [Animação] Os mesmos oito eventos, de três dispositivos (A, B e C), entram nos dois bancos. No PostgreSQL, a tabela guarda cada evento uma vez; a ordem física é ilustrativa; o índice B-tree por dispositivo aponta para linhas espalhadas na tabela. No Cassandra, o desenho representa um dia: cada par (dispositivo, dia) é uma partição, e dentro dela os eventos já ficam ordenados do mais recente para o mais antigo. 

A consulta "device = B": o PostgreSQL desce a árvore até a folha B e segue os ponteiros; o Cassandra lê uma partição lógica neste exemplo. Para responder outra pergunta, por IP por exemplo, o Cassandra precisa de outra tabela com outra chave: os dados se repetem por consulta. 

O quadro resume as diferenças. Relacional: esquema normalizado, SQL ad hoc com JOIN e agregação, ACID, escrita com WAL e fsync no commit, escala vertical. Wide-column: uma tabela por consulta, acesso pela chave de partição, escrita LSM, escala horizontal sem mestre, consistência ajustável e LWT só dentro de uma partição. 

Fontes: docs/entregas/17-11-vantagens-problema-modelagem.md · docs/data-model.md.

## 4 · Modelagem dos bancos

**⏱ 3:20–4:30 · Paulo.** [Animação] O diagrama resume dez campos de negócio (UUID v4, instante UTC em milissegundos, dispositivo, IP, categoria, tipo do evento, severidade, resultado, mensagem e metadados). A API também exige event_date igual à data UTC de occurred_at. No PostgreSQL ele vira uma linha em events, a reserva do UUID em event_registry e o dispositivo em devices. Quatro índices B-tree atendem as consultas: dispositivo + tempo, IP + tempo, alertas por severidade (índice parcial) e o índice de cobertura (occurred_at) INCLUDE (category, severity), usado pelo painel. 

No Cassandra, o mesmo evento vai para a tabela canônica events_by_id, que guarda conteúdo, revisão e estado do ciclo de vida, e para três projeções com só as chaves: events_by_device_day, events_by_ip_day e alerts_by_severity_day, esta última só para alertas. A partition key é (chave, dia), e a clustering key ordena por occurred_at DESC e event_id DESC. A tabela event_counts_by_day recebe +1 no contador da célula (dia, hora, categoria, severidade). 

Por que as projeções guardam só chaves: um UPDATE de conteúdo mexe só na tabela canônica, sem reescrever três cópias. O custo é uma leitura extra por resultado, que aparece no E2. Com 5 M de eventos, o Cassandra tem 15.410.557 linhas vivas, contra 5 M no PostgreSQL. 

Fontes: database/postgresql/001–002 · database/cassandra/001–003 · docs/data-model.md.

## 5 · Arquitetura do CyberGuard

**⏱ 4:30–5:30 · Pedro.** Monólito modular em Rust (Axum + Tokio), com adaptadores SQLx para o PostgreSQL e o driver Scylla para o Cassandra. A rota /api/{source}/… escolhe o banco; o CRUD e as consultas têm o mesmo contrato nos dois. 

[Animação, fase 1] Carga: o gerador Python produz os eventos de forma determinística, em chunks de 1.000. O carregador load_bulk.py roda um processo por banco e faz POST pela API real, então o PostgreSQL usa a mesma transação e o Cassandra o mesmo fluxo pending → projeções → active da aplicação. Não existe escrita dupla automática: são duas cargas independentes, com checkpoint por chunk. 

[Animação, fase 2] Consulta: o dashboard Svelte chama a API pelo proxy do Vite, escolhendo a fonte; a API consulta só aquele banco e devolve JSON, com o tempo do banco no cabeçalho Server-Timing. 

CRUD: CREATE responde 201 (novo), 200 (repetição idêntica) ou 409 (conflito); READ, 200, 404 ou 503 se o evento ainda está pending; UPDATE e DELETE exigem a revisão esperada; um UUID excluído nunca é reutilizado. 

Fontes: docs/architecture.md · backend/src/{api,domain,analytics,storage} · scripts/loading/load_bulk.py · docs/bulk-load.md.

## 6 · Geração e massa de dados

**⏱ 5:30–6:20 · Paulo.** [Animação] A massa é reprodutível: event(i) é função da seed 20261109 e do índice i, gerada em streaming em chunks de 1.000, cada um com SHA-256 no manifesto. Por isso 5 M contém exatamente os eventos de 1 M. O mundo sintético cobre 28 dias UTC, 393 dispositivos, 9.908 IPs e 20 campanhas de ataque. 

A barra cresce de 1 a 5 M nos dois bancos e para em cada marco: em cada um, o validador conferiu 22 de 22 itens, comparando o conteúdo integral exportado dos dois bancos, as projeções, as partições e a API. Resultado: 5.000.024 eventos em cada banco (5 M + 24 da amostra) e o rollup do Cassandra igual, célula a célula, à agregação do PostgreSQL (10.101 células). 

Disco em 5 M, Windows + WSL2/Docker: PostgreSQL 4,06 GB e keyspace do Cassandra 1,65 GB. As fronteiras de medição são diferentes (banco inteiro × keyspace), então não usamos isso como comparação de eficiência. 

A tentativa de 20 M no Arch Linux ficou incompleta (checkpoint de 17.409.000 no PostgreSQL e 20.000.000 no Cassandra), sem validação conjunta e sem benchmark: não entra na comparação. 

Fontes: data/bulk/cyberguard-bulk-v1.manifest-5000000.json · data/bulk/reports/validate-*, rollup-check-*, load-*-20000000-* · docs/bulk-load.md.

## 7 · Processamento das consultas

**⏱ 6:20–7:20 · Pedro.** [Animação, PostgreSQL] O planejador usa events_device_time_idx: desce da raiz até a folha do dispositivo e percorre as folhas encadeadas em ordem decrescente de tempo até 101 entradas (100 da página + 1 para saber se há próxima). As linhas completas vêm na mesma consulta. No banco: 1,64 ms. 

[Animação, Cassandra] A API lê as partições (device_id, dia), do dia mais recente para trás, até sete dias. A projeção devolve só (occurred_at, event_id), já ordenados. Para cada candidato, a API faz uma leitura em events_by_id, até 32 em paralelo, e filtra só os eventos active. O número de leituras depende das partições e dos candidatos examinados. No banco: 5,90 ms. 

Localizar é barato nos dois. A diferença está em responder: o PostgreSQL entrega a página em uma consulta; o Cassandra paga uma leitura canônica por resultado, consequência de as projeções guardarem só chaves. Mediana HTTP: 3,74 ms × 8,73 ms, PostgreSQL 2,33× mais rápido. 

Fontes: campanha Windows + WSL2/Docker 5 M (20261124T095108Z-main), q1_device_hot_page, 30 medições · docs/query-patterns.md · backend/src/storage/cassandra.rs.

## 8 · Pré-agregação de dados

**⏱ 7:20–8:00 · Paulo.** [Animação, PostgreSQL] O painel conta eventos por hora, categoria e severidade em sete dias. Na massa de 5 M, a janela tem 1.224.610 eventos: o PostgreSQL lê uma entrada do índice de cobertura por evento e agrupa no momento da leitura. No banco: 450,0 ms. 

[Animação, Cassandra] Na escrita, cada evento ativado soma +1 no contador da sua célula (dia, hora, categoria, severidade). Na leitura, o painel só busca os contadores prontos: no máximo 7 partições × 24 horas × 15 combinações = 2.520 células, qualquer que seja o volume. No banco: 4,44 ms. 

A razão entre os eventos na janela e o limite superior de células é 486:1. É uma comparação de cardinalidade. O custo foi transferido para a escrita, e o contador precisa de proteção contra falhas, assunto do slide 13. 

Fontes: campanha Windows + WSL2/Docker 5 M, overview_7d (Server-Timing, mediana de 30) · events_time_cover_idx × event_counts_by_day · docs/query-patterns.md.

## 9 · Metodologia e métricas

**⏱ 8:00–8:40 · Pedro.** [Animação] Para E1–E4: 30 passadas de pré-aquecimento descartadas (JVM e caches), 5 aquecimentos descartados, 30 medições em pares intercalados, alternando a ordem PG→CS e CS→PG, e verificação de equivalência: o JSON canônico das duas respostas precisa ter o mesmo hash em todos os pares. Só então os resultados entram: mediana, p25–p75 e p95. 

Métricas: latência HTTP é o que o cliente percebe (API, banco e serialização); DB Time vem do Server-Timing e isola o acesso ao banco; a mediana resiste a picos de GC e autovacuum, e a faixa interquartil descreve a dispersão central; throughput é medido nas escritas com 8 clientes; speedup é a razão entre medianas, sempre dentro do mesmo ambiente. 

Condições: cache quente (declarado como limitação), API em build release, benchmarks só via benchmarks/run_benchmarks.py, dois ambientes separados (Windows + WSL2/Docker e Arch Linux) que não se misturam. 

Fontes: docs/benchmark-methodology.md · benchmarks/run_benchmarks.py · benchmarks/run_scale_point.py.

## 10 · Benchmarks de leitura — E1–E3

**⏱ 8:40–9:30 · Pedro.** [Animação] Seis operações de leitura por chave: READ por UUID (E1), Q1 por dispositivo em três variações (E2), Q2 por IP e Q3 por severidade (E3). Em todas, o PostgreSQL teve a menor mediana: de 1,29× a 2,58×. Em cinco delas as faixas p25–p75 não se sobrepõem; no READ por UUID se sobrepõem, o que descreve a dispersão e não constitui teste de significância. 

Neste modelo, o PostgreSQL usa o índice para localizar linhas e entrega a página numa consulta; o Cassandra faz uma leitura canônica por resultado. A maior razão está em 10 páginas (2,58×), em que as leituras extras se acumulam. 

No Arch Linux, campanha separada com a mesma massa validada e o mesmo protocolo: mesmo vencedor nas 6, de 1,18× a 2,42×. Hipótese H1 (busca por chave favorece o relacional) sustentada. 

Fontes: 20261124T095108Z-main (Windows + WSL2/Docker) · 20261201T213602Z-main (Arch Linux) · resposta idêntica em todos os pares.

## 11 · Benchmarks de agregação — E4

**⏱ 9:30–10:20 · Paulo.** [Animação] O painel de 7 dias em 1, 2 e 5 M de eventos. O PostgreSQL cresce com a massa, de 90,78 para 452,6 ms, porque a janela tem mais eventos para agrupar (244.881, 489.346 e 1.224.610). O Cassandra fica praticamente plano, perto de 8 ms, porque lê no máximo 2.520 contadores. A razão cresce: 14,8×, 21,9× e 53,83×. 

Windows + WSL2/Docker, 5 M: 452,6 ms ÷ 8,41 ms ≈ 53,83×; uma réplica no mesmo volume deu 52,05×. Arch Linux, ambiente separado, mesma massa e mesmo protocolo: 396,1 ms ÷ 3,49 ms ≈ 113,54×. Os dois números não se combinam: hardware, sistema e virtualização diferentes; comparamos os bancos só dentro de cada ambiente. 

O que este resultado mede: pré-agregação na escrita contra agregação na leitura, num nó. O PostgreSQL recebeu índice de cobertura, estatísticas atualizadas e o SQL mais rápido testado. Hipótese H2 sustentada. Outras janelas, para perguntas: 1 dia (22,27× Windows + WSL2/Docker) e 7 dias só alertas (31,25×). 

Fontes: 20261123T193439Z-main (1 M) · 20261123T201831Z-main (2 M) · 20261124T095108Z-main (5 M) · réplica 20261124T095430Z-main · Arch Linux 20261201T213602Z-main.

## 12 · Escrita e durabilidade — E5 e E6

**⏱ 10:20–11:10 · Paulo.** [Animação, E5] Controle: e se o PostgreSQL também pré-agregasse? Agregando na leitura, 420,2 ms; com uma view materializada, a leitura cai para 1,25 ms, mas cada REFRESH completo custa 1.692 ms, e a view fica defasada entre refreshes. O rollup do Cassandra lê em 4,44 ms e recebe incrementos e decrementos nas transições de CREATE e DELETE. Atenção à fronteira: o PostgreSQL foi medido via psql e o Cassandra via Server-Timing; compare ordens de grandeza, não décimos. 

[Animação, E6] Escritas com 8 clientes: CREATE, UPDATE e DELETE. Na configuração padrão de cada banco, o Cassandra foi mais rápido nas três, porque confirma após o commit log, que vai ao disco a cada 10 s, enquanto o PostgreSQL faz fsync a cada commit. Comparando confirmações anteriores ao fsync, com o PostgreSQL também confirmando antes do fsync (synchronous_commit = off), o PostgreSQL vence as três. O resultado depende da política de durabilidade neste ambiente. 

No Arch Linux, o padrão foi misto e, antes do fsync, o PostgreSQL venceu as três. Hipótese H3 (escrita depende da política de durabilidade) sustentada. As vazões são as registradas no resumo. O E6 histórico não preservou a duração de parede por rodada. O E5 histórico não verificou o frescor da view antes da leitura. 

Fontes: 20261124T095108Z-main (pg_control; E6 padrão) · 20261124T095354Z-durability · Arch Linux 20261201T213602Z-main e -213757Z-durability · 10 rodadas × 100 eventos.

## 13 · Consistência e integridade

**⏱ 11:10–12:00 · Pedro.** [Animação, versão histórica] O CREATE no Cassandra: LWT reserva o UUID como pending, um logged batch grava as projeções e outra LWT ativa o evento. Só depois vem o +1 no contador. Se a API cair entre a ativação e o incremento, o evento existe, mas o painel fica com um a menos, sem erro: contadores não são idempotentes e não podem ser repetidos com segurança. Isso aconteceu nas cargas: 4 eventos em 3 M, 2 em 4 M (Windows + WSL2/Docker) e 35 em 5 M (Arch Linux), todos corrigidos pela reconciliação antes de medir. 

[Animação, versão final] O schema 003 grava antes uma intenção durável por dia e UUID (rollup_pending_by_day). O vencedor da LWT tenta atualizar o contador uma vez, sem retry, e só remove a intenção depois de confirmar o +1. Se cair no meio, a intenção fica como evidência; o painel daquele dia responde 503 rollup_pending, ou seja, falha fechada, até a reconciliação (reconcile_rollup.py --apply, com a API ociosa) recalcular e limpar. 

Trade-off: o CREATE passa de 2 para 4 operações condicionais (Paxos) e o painel faz uma leitura extra por dia. E1–E6 mediram a versão histórica. No ensaio isolado do release corrigido, 24 painéis responderam HTTP 200 durante 32 sequências CRUD. Uma intenção persistente retornou 503 rollup_pending. Com 8 clientes e 80 amostras por operação e variante, a mediana HTTP do CREATE passou de 12,04 para 19,58 ms e o p95 de 15,30 para 64,91 ms. O Cassandra do ensaio era descartável. A reconciliação independente na massa de 5 M encontrou zero diferenças. 

Fontes: docs/consistency.md (Rollup do painel; Proteção após falhas) · data/bulk/reports/rollup-reconcile-* · database/cassandra/003_rollup_guard.cql · scripts/validation/test_recovery.py · evidencias/ensaio-release.txt.

## 14 · Demonstração prática

**⏱ 12:00–16:00 · Pedro e Paulo.** Troque para o navegador com o dashboard (os itens da lista são links). Se a demonstração falhar, a captura do slide serve de apoio, com a massa de 5 M conferida nos dois bancos. 

1. Visão geral: escolha o período e os filtros (dias, categoria, severidade); mostre indicadores, série horária e volume diário. 2. Alterne PostgreSQL ⇄ Cassandra: os totais são os mesmos, o tempo de resposta muda (o card mostra o tempo no banco e o HTTP). 3. Investigação: Q1 por dispositivo, Q2 por IP e Q3 por severidade, com cursor de página e READ por UUID. 4. Comparação ao vivo: o painel agregado executado N vezes nos dois bancos, com medianas. 5. Benchmarks: escala 1 → 5 M e as campanhas Windows + WSL2/Docker e Arch Linux separadas. 

Se a API cair durante a demo, o dashboard mostra o estado de erro; diga isso e use a captura. Não invente números ao vivo. 

Fontes: frontend/ · docs/apresentacao/roteiro-demo.md · captura src/assets/capturas/visao-geral.png (03/12, 5 M).

## 15 · Conclusão

**⏱ 16:00–20:00 · Pedro e Paulo.** [Animação] Cada barra mostra quem foi mais rápido e por quanto (razão entre medianas, escala logarítmica). PostgreSQL: buscas por chave e páginas (1,29× a 2,58×) e escritas quando os dois confirmam antes do fsync. Cassandra: painel pré-agregado (53,83× no Windows + WSL2/Docker e 113,54× no Arch Linux, ambientes separados) e escritas na configuração padrão de cada banco. 

Modelagem: a vantagem do E4 vem da decisão de pré-agregar na escrita, não do motor isolado; a do E1–E3 vem da B-tree entregar a página completa. Durabilidade e consistência: a escrita padrão mais rápida do Cassandra usa outra política de durabilidade, e o contador correto exigiu intenção durável, com 2 LWT a mais no CREATE. 

Limitações: um nó Cassandra, sem cluster; recursos de memória diferentes para cada contêiner; cache quente; massa sintética com janela fixa; réguas de medição distintas (HTTP, Server-Timing com drivers diferentes, psql no E5); benchmarks da versão histórica; 20 M incompleto fora da comparação. 

Encerramento: escolha pelo padrão de acesso, pela consistência exigida e pelo crescimento esperado. Abra para perguntas; respostas preparadas em APOIO.md e a versão técnica completa em referencia-57/. 

Fontes: síntese dos slides 10–13 · docs/benchmark-methodology.md (Limitações).

