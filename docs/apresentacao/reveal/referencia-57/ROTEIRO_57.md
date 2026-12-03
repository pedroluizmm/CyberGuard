# CyberGuard · Roteiro dos apresentadores

> Gerado de `index.html` por `npm run notes`. Não edite à mão: edite as notas e regenere.
> Numeração = número do slide na tela (horizontal.vertical). Slides verticais (↓) são aprofundamentos opcionais.

## 1 · Os mesmos dados.Duas arquiteturas.Diferentes respostas.

*CyberGuard · Projeto 3 · Banco de Dados NoSQL · UNIFOR*

**⏱ 0:00–0:35 · Pedro.** Apresentem-se e digam o paradigma sorteado (orientado a colunas) e o par comparado: Apache Cassandra 5 e PostgreSQL 17. 

Aponte o desenho: um fluxo de eventos de segurança chega e se divide em duas estruturas. À esquerda do ponto âmbar, os eventos são os mesmos. À direita, cada banco guarda esses eventos de um jeito: linhas e índices em um, partições e contadores no outro. 

Frase de abertura (natural, sem ler): "Nós carregamos exatamente os mesmos cinco milhões de eventos em dois bancos muito diferentes. A pergunta desta apresentação não é qual banco é melhor. É por que o mesmo dado produz respostas tão diferentes dependendo da pergunta." 

[PAUSA curta] Transição: "Vamos começar pela pergunta que um analista faz numa segunda-feira de manhã."

## 2 · Segunda-feira, 9h. O analista do SOC pergunta: o que aconteceu nesta semana?

*O problema*

**⏱ 0:35–1:20 · Pedro.** Situe o domínio: um SOC (centro de operações de segurança) recebe eventos o tempo todo de firewalls, VPN, controladores de domínio, IDS, EDR, servidores e estações. 

O número em âmbar é real: é a quantidade de eventos que caem na semana do painel quando a base tem 5 milhões. [CLIQUE 1] O analista quer a visão do todo: contagens por hora, categoria e severidade. [CLIQUE 2] E depois quer o detalhe: o histórico de um sensor, a atividade de um IP de campanha, os alertas de uma severidade, o conteúdo de um evento. 

Os valores mostrados (ids-sensor-06, o IPv6 de campanha, severidade 3) são exatamente os filtros usados nos experimentos E2 e E3. Não são exemplos inventados. 

Transição: "O problema é que essas perguntas cortam os mesmos eventos de jeitos diferentes."

## 2.2 · Um evento é pequeno, imutável na identidade e chega sem parar. ↓

*Aprofundamento · O domínio modelado*

**Opcional (pergunta sobre o domínio).** O contrato é próprio do CyberGuard e só se inspira no OCSF: não é uma implementação OCSF. Os campos de roteamento são imutáveis de propósito: no Cassandra, mudar a chave de partição significa mover a linha de lugar, e no PostgreSQL mudaria a posição nos índices. Corrigir dispositivo ou data exige criar outro UUID e excluir o anterior. 

Severidade é um inteiro de 1 a 5. Q3 filtra severidade exata, não mínima.

## 3 · Quando cinco milhões de eventos precisam virar respostas, cada pergunta corta os dados de um jeito.

*Complexidade*

**⏱ 1:20–2:00 · Pedro.** [CLIQUE 1] As três perguntas de investigação: são buscas por uma chave conhecida dentro de uma janela de tempo, ordenadas e paginadas. [CLIQUE 2] O painel é diferente: não quer eventos, quer contagens. 

[CLIQUE 3] Contrato comum: janelas de até sete datas, páginas de até cem, cursor por chave (keyset) e não OFFSET, e a exigência de que os dois bancos devolvam exatamente o mesmo JSON. Isso foi verificado com hash em todos os benchmarks. 

Feche com a tensão: "Ou o banco descobre a resposta na hora da leitura, ou alguém prepara a resposta na hora da escrita. Essa é a decisão que separa os dois paradigmas."

## 4 · Não queremos saber qual banco é mais rápido. Queremos saber quando, e por quê.

*Objetivo experimental*

**⏱ 2:00–2:40 · Paulo assume.** Este é o compromisso metodológico. Não é uma competição em que torcemos pelo NoSQL. 

[CLIQUE 1] H1: busca por chave favorece o PostgreSQL. [CLIQUE 2] H2: o painel favorece o Cassandra por causa da pré-agregação. [CLIQUE 3] H3: na escrita, a política de durabilidade pesa mais que o modelo. 

Diga explicitamente: "As três foram escritas antes de medir. No fim, vamos dizer quais se sustentaram." 

[CLIQUE 4] A comparação é justa por construção: a mesma requisição HTTP vai para a mesma API, que só troca o adaptador de armazenamento. Justificativa da dupla: eventos de segurança são o caso clássico de série temporal com muita escrita (wide-column), mas correção com revisão e unicidade global de UUID são naturais no relacional. Isso torna a comparação honesta.

## 5 · Um modelo pergunta o que os dados são. O outro, como serão lidos.

*Fundamentação*

**⏱ 2:40–3:30 · Paulo.** [CLIQUE 1] No relacional, o modelo nasce das entidades: um evento, um dispositivo, uma reserva de UUID. O banco garante integridade e o planejador decide, a cada consulta, como usar os índices B-tree. Por isso aceita perguntas que ninguém previu. 

[CLIQUE 2] No wide-column, o modelo nasce das consultas. A chave de partição passa por um hash e vira um token, que decide em qual nó a partição mora. Dentro da partição, as linhas ficam fisicamente ordenadas pelas colunas de clustering. Para responder a outra pergunta, cria-se outra tabela com outra chave: isso é desnormalização. 

[CLIQUE 3] Frase-chave: "Nenhum dos dois está errado; cada um aceita um custo diferente." Para a arquitetura distribuída e a pesquisa de mercado, há slides abaixo (↓), se o professor perguntar.

## 5.2 · O Cassandra foi desenhado para um anel de nós. Nós medimos um nó só. ↓

*Aprofundamento · Arquitetura distribuída do Cassandra*

**Opcional.** Use se perguntarem "e a escalabilidade?". O ponto honesto: as vantagens de produção do Cassandra (escala linear, multi-datacenter, ausência de ponto único de falha) dependem de vários nós. Com um nó e RF=1, LOCAL_QUORUM é o próprio nó. Usamos um nó porque a máquina tem 16 GB e o objetivo era comparar modelagem e consultas.

## 5.3 · Bigtable + Dynamo: herança, licença e onde o paradigma é usado. ↓

*Aprofundamento · Pesquisa sobre o paradigma*

**Opcional (critério Pesquisa).** Ressalte a origem dupla e por que o cenário de eventos de segurança está na lista dos casos adequados. O caso Discord ilustra custos operacionais (compactação, GC da JVM).

## 5.4 · No índice composto, a ordem das colunas é a ordem da resposta. ↓

*Aprofundamento · B-tree e planejamento*

**Opcional.** Igualdade primeiro, depois o intervalo de tempo, depois o desempate. É a mesma ordem da cláusula ORDER BY, por isso o banco não ordena nada. O índice parcial do Q3 evita indexar eventos que não são alertas. O plano citado vem do EXPLAIN (ANALYZE, BUFFERS) gravado pela validação de 5 M.

## 6 · Antes da consulta, existe uma decisão de modelagem.

*Decisões de modelagem*

**⏱ 3:30–3:50 · Paulo.** Mostre um evento de verdade, do contrato. "Para o projeto, um registro é um evento lógico com um UUID. Quantas linhas físicas ele vira é uma decisão de modelagem." Destaque a cor: identidade imutável em branco, conteúdo mutável em âmbar. [AVANÇAR: o evento vai se transformar]

## 7 · O mesmo evento vira estruturas diferentes.

*Decisões de modelagem*

**⏱ 3:50–5:00 · Paulo.** [Auto-Animate: o cartão encolhe para a esquerda e surgem as duas colunas.] 

PostgreSQL: o evento existe uma vez em `events`; `event_registry` reserva o UUID para sempre, inclusive depois do DELETE; `devices` garante a FK. Quatro índices, um por padrão de acesso, incluindo um índice de cobertura para o painel: ele já contém categoria e severidade, então a agregação lê só o índice. 

Cassandra: uma tabela canônica por UUID e uma tabela para cada pergunta. K é a chave de partição, C são as de clustering. A decisão mais importante: as projeções guardam só as chaves imutáveis. Mensagem e metadados ficam só no canônico. Por quê? Se copiássemos o conteúdo em três ou quatro tabelas, cada UPDATE viraria três ou quatro escritas e poderia divergir. [CLIQUE] O preço aparece daqui a pouco: uma leitura extra por resultado. 

A tabela de contadores é a resposta do painel escrita pronta. Pergunta provável: "por que outcome não é dimensão do contador?" Porque é mutável; um PUT teria de mover a contagem.

## 7.2 · PostgreSQL: integridade declarada e índices por padrão de acesso. ↓

*Aprofundamento · Esquema relacional real*

**Opcional.** Percorra com as setas: a reserva de UUID, as FKs com RESTRICT (sem cascata), os CHECKs que garantem data UTC e precisão de milissegundos, e o índice de cobertura do painel. Ele foi acrescentado na Task 04 para dar ao PostgreSQL o melhor caminho de leitura possível: não houve concorrente mal configurado.

## 7.3 · Cassandra: a chave primária é o plano de acesso. ↓

*Aprofundamento · Esquema wide-column real*

**Opcional.** Os parênteses duplos marcam a chave de partição composta. `events_by_ip_day` e `alerts_by_severity_day` seguem o mesmo desenho. A tabela `rollup_pending_by_day` é da versão final (auditoria); explico no fim. Não há TTL: expirar projeções e conteúdo de forma independente criaria inconsistência.

## 7.4 · Um evento lógico, quantas linhas físicas? ↓

*Aprofundamento · Amplificação e armazenamento*

**Opcional.** 3N + A: N linhas canônicas, N de dispositivo, N de IP e A de alertas. É a desnormalização tornada concreta. Armazenamento: os números estão aqui porque o professor pede documentação do tamanho, mas as fronteiras de medição são diferentes, então não tiramos conclusão de eficiência. O Cassandra comprime SSTables; o PostgreSQL mantém cinco índices B-tree e a tabela de reservas.

## 8 · Da geração à tela: cada peça tem uma única responsabilidade.

*Implementação*

**⏱ 5:00–5:50 · Pedro.** Construa o diagrama clique a clique. 

[CLIQUE 1] Python: gera a massa de forma determinística, carrega pela API (não por atalho no banco), valida e roda os benchmarks. O executor experimental fica fora da API de propósito: repetição e medição não se misturam com consultas de negócio. 

[CLIQUE 2] A API em Rust com Axum e Tokio é um monólito modular: o módulo de domínio valida tudo antes de qualquer I/O; analytics define o mesmo contrato para os dois bancos; storage tem um adaptador para cada banco. Ela devolve o cabeçalho Server-Timing com o tempo do adaptador: é a nossa segunda régua de medição. 

[CLIQUE 3] Os dois bancos. No PostgreSQL, toda escrita é uma transação. No Cassandra, o ciclo de vida usa transações leves (LWT) e batch. 

[CLIQUE 4] O dashboard Svelte consulta a mesma API; o navegador nunca recebe credenciais. 

[CLIQUE 5] Frase-chave: cada requisição escolhe um banco. Não escondemos escrita dupla. Ver ↓ para contrato da API e ciclo de vida.

## 8.2 · CRUD equivalente nos dois bancos, com revisão esperada. ↓

*Aprofundamento · CRUD e contrato HTTP*

**Opcional (critério CRUD).** O mesmo corpo funciona nos dois bancos; só muda o source. A idempotência por UUID permite repetir um CREATE com segurança: repetição idêntica devolve 200 sem duplicar. O DELETE preserva a reserva para que um retry antigo não ressuscite o evento.

## 8.3 · No Cassandra, o ciclo de vida substitui a transação. ↓

*Aprofundamento · Escrita sem transação SQL*

**Opcional.** Se a API cair no meio, o estado durável diz onde parou; o repair ou a repetição idêntica do CREATE conclui a operação. A carga de 5 M usou isso: checkpoint por chunk e reenvio do chunk incompleto. Ponto a guardar para a auditoria: o contador do painel muda exatamente na transição para active (+1) e para deleted (−1).

## 9 · Reprodutível antes de ser grande.

*Massa de dados*

**⏱ 5:50–6:50 · Pedro.** O ponto não é o tamanho, é poder reproduzir. Qualquer volume até o limite do gerador é refeito byte a byte a partir da seed: o GitHub guarda só o manifesto com hashes por bloco de mil eventos. 

[CLIQUE 1] Marcos validados: 1, 2, 3, 4 e 5 milhões nos dois bancos, cada um com 22 de 22 verificações. A validação exporta tudo dos dois bancos e compara conteúdo, chaves de cada projeção, duplicação e estados. 5 M também foi validado no Arch. 

[CLIQUE 2] A tentativa de 20 milhões no Arch: o PostgreSQL parou num checkpoint de 17.409.000; o Cassandra registrou 20.000.000. Não houve validação conjunta nem benchmark. **20 M não é um volume comparativo.** 

[CLIQUE 3] O que vale: 5.000.024 eventos em cada banco (os 24 são a amostra de testes), 22/22 e 10.101 células do contador iguais, célula a célula, à agregação independente do PostgreSQL.

## 9.2 · Ruído de fundo, picos e campanhas, sem dados pessoais. ↓

*Aprofundamento · Realismo controlado*

**Opcional.** A massa é sintética por decisão: não há dados pessoais nem credenciais. O realismo é controlado e documentado no manifesto, que também calcula a distribuição exata das partições antes da carga.

## 9.3 · Particionar por dia não garante partições pequenas, então medimos. ↓

*Aprofundamento · Partições medidas em 5 M*

**Opcional.** Resposta pronta para "e as hot partitions?". A maior partição tem cerca de 59 mil linhas, abaixo do limiar de revisão. Num cenário mais concentrado, a saída seria bucket horário ou shard derivado do UUID, com fan-out limitado.

## 10 · Encontrar rapidamente não significa responder rapidamente.

*A mesma consulta em cada banco · Q1 dispositivo, página de 100*

**⏱ 6:50–7:50 · Paulo.** Este é o slide que explica E1 a E3. Mesma pergunta: os 100 eventos mais recentes do ids-sensor-06 numa semana com 67.624 eventos desse sensor. 

[CLIQUE 1–3] PostgreSQL: o planejador vê que igualdade, intervalo e ordem casam com o índice composto; desce a árvore, percorre em ordem e para no LIMIT. O conteúdo vem junto: uma consulta. [PAUSA] 

[CLIQUE 4] Cassandra: localizar a partição é barato, é um hash. [CLIQUE 5] Mas a projeção só tem chaves. [CLIQUE 6] Para montar a resposta, a API lê o registro canônico de cada candidato, até 101, com 32 em paralelo. [CLIQUE 7] Filtra o que está ativo e monta a página. 

[CLIQUE 8] Resultado: PostgreSQL cerca de 2,3 vezes mais rápido. Frase-chave: "Localizar a partição não é o mesmo que ter a resposta." Esse é o custo consciente da decisão de não copiar o conteúdo nas projeções. 

Transição: "Até aqui o relacional ganhou. Agora, a pergunta do painel."

## 10.2 · Ler em paralelo reduziu o custo, mas não mudou o vencedor. ↓

*Aprofundamento · Otimização do N+1 histórico 15/11 · 1 M*

**Opcional.** Na primeira versão, as leituras canônicas eram sequenciais: o clássico N+1. Com `futures::stream::buffered` e concorrência 32, as páginas caíram de 26–43 ms para 7–11 ms, preservando ordem, filtro, limite de varredura e cursor, com resultados idênticos. O PostgreSQL continuou na frente. Próximo passo possível, não implementado: desnormalizar o conteúdo nas projeções, ao custo de amplificar o UPDATE.

## 11 · E se parte da resposta já estivesse calculada?

*A pergunta do painel · 7 dias, massa de 5 M*

**⏱ 7:50–8:40 · Paulo.** Este é o coração do trabalho. [CLIQUE 1] À esquerda, o que o PostgreSQL precisa percorrer: cada quadradinho são cerca de 510 entradas de índice. Mais de 1,2 milhão de entradas para uma semana. Mesmo lendo só o índice de cobertura, sem tocar a tabela, o trabalho cresce com o número de eventos. 

[CLIQUE 2] À direita, o Cassandra: sete partições, uma por dia, cada uma com no máximo 24 horas vezes 15 combinações de categoria e severidade. No máximo 2.520 contadores. E esse número não muda se a base dobrar. 

[CLIQUE 3] No banco: centenas de milissegundos contra poucos milissegundos. [PAUSA] E aqui vem a ressalva que precisa ser dita: os dois não fazem o mesmo trabalho. O que estamos medindo é o benefício de pré-agregar na escrita, não um motor mais rápido.

## 11.2 · Agregar na leitura × manter o contador na escrita. ↓

*Aprofundamento · SQL e CQL do painel*

**Opcional.** O PostgreSQL recebeu o melhor SQL que encontramos: testamos três expressões de agrupamento com EXPLAIN ANALYZE e usamos date_bin, a mais rápida. Categoria e severidade são filtradas na aplicação no Cassandra, porque a partição tem no máximo 360 células. O decremento (−1) acontece na transição deleting → deleted.

## 12 · Medir também é uma decisão de projeto.

*Metodologia*

**⏱ 8:40–9:40 · Pedro.** [CLIQUE 1] O Cassandra roda na JVM e leva centenas de operações para estabilizar. Medir o volume pequeno frio e o grande quente favoreceria o Cassandra artificialmente; por isso todas as execuções oficiais fazem 30 passadas descartadas antes dos 5 aquecimentos. [CLIQUE 2] São 30 medições por operação e banco, três vezes o mínimo exigido, em pares alternados: se a máquina esquentar ou o autovacuum rodar, os dois lados sofrem igual. 

[CLIQUE 3] Validade: uma operação só conta se os dois bancos devolverem o mesmo hash do JSON canônico em todos os pares. Isso aconteceu em todas as operações. 

[CLIQUE 4] Controles antes de cada volume. [CLIQUE 5] As duas réguas: o tempo HTTP é a experiência; o Server-Timing isola o banco. Pergunta provável: "e o cache?" Todas as medições são com cache quente; não fizemos cache frio porque esvaziar o cache do SO da VM exigiria um procedimento destrutivo. Os acertos de cache estão registrados por execução.

## 12.2 · Cada número responde a uma pergunta diferente. ↓

*Aprofundamento · Por que cada métrica*

**Opcional, mas provável.** Se o professor perguntar "por que mediana?": porque 30 amostras de latência têm cauda longa, e um pico de GC deslocaria a média. O IQR é o critério de robustez que usamos: se as caixas não se sobrepõem, a diferença não é ruído. O ±40% vem da réplica de 2 M, rodada três minutos depois com o mesmo protocolo.

## 12.3 · Painel de 7 dias em 5 M: as caixas nem se aproximam. ↓

*Aprofundamento · Distribuição real das 30 medições*

**Opcional.** Mostra por que a mediana e o IQR bastam aqui: as distribuições estão separadas por duas ordens de grandeza. Note a dispersão maior no PostgreSQL, que agrega mais de um milhão de entradas por requisição. As campanhas estão em painéis separados, porque são ambientes diferentes.

## 12.4 · Dois ambientes, nunca misturados. Três tipos de afirmação. ↓

*Aprofundamento · Condições e status das afirmações*

**Opcional.** A campanha Windows rodou com o notebook na bateria: isso afeta valores absolutos, por isso comparamos sempre os bancos dentro do mesmo ambiente. Os limites de memória são assimétricos (5 GiB × 2 GiB): é uma ameaça à validade que declaramos, não um ajuste a favor de ninguém. As execuções excluídas (Docker degradado após suspensão) estão listadas em excluded.json com o motivo.

## 13 · Na busca por chave e nas páginas, o PostgreSQL venceu todas.

*Resultados · E1–E3 · campanha Windows, 5 M*

**⏱ 9:40–10:20 · Pedro.** Comece pelo caso favorável ao relacional: é a nossa forma de mostrar que não escondemos resultado. Seis operações: READ por UUID, Q1 com página e com dez páginas, Q1 de dispositivo pouco ativo, Q2 e Q3. 

O PostgreSQL venceu todas, de 1,3 a 2,6 vezes. No READ por UUID, a diferença existe na mediana mas os intervalos interquartis se sobrepõem: marcamos com asterisco e não chamamos de robusta. 

[CLIQUE] No Arch, ambiente diferente, o vencedor foi o mesmo nas seis. H1 se sustentou. Transição: "E agora o painel, onde a hipótese era o contrário."

## 14 · A vantagem do painel cresce com a massa, porque só um lado agrega.

*Resultados · E4 painel 7 dias · campanha Windows, 1 → 2 → 5 M*

**⏱ 10:20–11:20 · Pedro.** Construa o gráfico com a fala. Eixo horizontal: tamanho da base. Abaixo de cada marco, quantos eventos caem na semana do painel. 

[CLIQUE 1] O Cassandra: praticamente plano. Lê os mesmos no máximo 2.520 contadores em 1, 2 ou 5 milhões. [CLIQUE 2] O PostgreSQL: cresce junto com a massa, porque agrega cada evento da janela. [CLIQUE 3] As razões: 14,8 vezes em 1 M, 21,9 em 2 M. A tabela mostra o tempo dentro do banco: 88 para 450 ms no PostgreSQL; 3 para 4 ms no Cassandra. 

[CLIQUE 4] [PAUSA] Em 5 milhões, 53,83 vezes. Uma réplica no mesmo volume deu 52,05. E logo em seguida a ressalva, dita com a mesma ênfase: isso mede a pré-agregação num nó; não é uma afirmação sobre todas as consultas nem sobre cluster. 

Se perguntarem "por que o Cassandra subiu de 6 para 8 ms?": está dentro do ruído entre execuções (até ±40%); no banco, 3,1 para 4,4 ms. Ver ↓ para o Arch e para a variação de todas as operações.

## 14.2 · Outro ambiente, mesmo sentido: 113,54× no painel semanal. ↓

*Resultados · E4 · campanha Arch Linux, 5 M*

**⏱ (dentro do slide anterior, 20 s) · Pedro.** O colega Paulo repetiu a campanha de 5 M em Arch Linux. O sentido do resultado se repetiu: 113,54 vezes no painel semanal. Não explicamos a diferença entre 53 e 113: os ambientes diferem em hardware, sistema e camada de virtualização (a Windows usa a VM do Docker Desktop e rodou na bateria). Qualquer causa seria hipótese.

## 14.3 · De 1 M para 5 M, só a agregação do PostgreSQL sai do ruído. ↓

*Aprofundamento · O que muda com a massa · Windows*

**Opcional.** Cada ponto é a mediana em 5 M dividida pela mediana em 1 M. Dentro da faixa cinza, não atribuímos a mudança ao volume. As três operações do painel no PostgreSQL saem da faixa, porque o trabalho cresce com os eventos do período. As buscas por chave ficam estáveis nos dois bancos: B-tree e partição localizam a chave sem varrer a massa.

## 15 · Desempenho também tem um preço. E se o PostgreSQL também pré-agregasse?

*Controle experimental · E5 · campanha Windows, 5 M*

**⏱ 11:20–12:00 · Paulo.** Este é o experimento que impede a conclusão errada. Pergunta: o PostgreSQL perde porque é lento, ou porque estamos comparando agregação contra pré-agregação? 

[CLIQUE 1] Uma view materializada com as mesmas células horárias, fora da aplicação. [CLIQUE 2] Lida, ela responde em pouco mais de 1 ms. Então o PostgreSQL também lê rápido quando pré-agrega. [CLIQUE 3] Mas o REFRESH recalcula tudo e cresceu com a tabela, até 1,7 segundo em 5 M, e entre um refresh e outro o painel mente por omissão. [CLIQUE 4] No Cassandra, o custo é incremental: um contador por escrita. Só que contador não é idempotente, e isso nos leva à auditoria. 

Cuidado ao comparar números: o E5 é medido com psql, sem driver nem HTTP. Não compare 1,25 com 4,44 como se fossem a mesma régua.

## 16 · Na escrita, a política de durabilidade pesa mais que o modelo.

*Resultados · E6 escritas, 8 clientes concorrentes · campanha Windows, 5 M*

**⏱ 12:00–12:40 · Paulo.** Oito clientes concorrentes criam, atualizam e excluem cem eventos novos por rodada. Ao final, o painel daquela janela volta a zero nos dois bancos: prova de que os contadores acompanharam os ciclos de vida. 

Na configuração padrão o Cassandra é mais rápido. Mas atenção: o PostgreSQL só confirma depois do fsync do WAL, e o Cassandra confirma antes do fsync periódico do commitlog. [CLIQUE 1] Igualando a política de confirmação, o PostgreSQL vence as três. [CLIQUE 2] E mesmo assim as janelas de perda não são iguais. Conclusão: a vantagem padrão vem da durabilidade, não do modelo. O CREATE do Cassandra ainda paga LWT, batch e o contador do painel. 

Ver ↓ para o Arch, onde o padrão deu resultado misto.

## 16.2 · No Arch, mesmo no padrão, o PostgreSQL venceu CREATE e DELETE. ↓

*Resultados · E6 · campanha Arch Linux, 5 M*

**Opcional.** Mostre se perguntarem "o Cassandra não é feito para escrita?". No Arch, na configuração padrão, o PostgreSQL venceu CREATE e DELETE e o Cassandra venceu UPDATE; confirmando antes do fsync, o PostgreSQL venceu as três. Lembrete: no Cassandra, o CREATE inclui duas LWT (Paxos), um batch e o contador.

## 17 · Uma resposta rápida também precisa estar certa.

*Auditoria final · consistência da pré-agregação*

**⏱ 12:40–13:50 · Paulo.** Não é uma lista de bugs; é a consequência direta da decisão que nos deu o 53×. Linha de cima: o CREATE histórico. O evento é ativado por uma LWT e só depois o contador é incrementado. 

[CLIQUE 1] Se a API cair ou o incremento falhar exatamente entre esses dois passos, o evento existe, mas o painel fica com um a menos. Contador não é idempotente, então não dá para simplesmente repetir: repetir poderia contar duas vezes. E a versão antiga só registrava um log. 

[CLIQUE 2] Isso não é teórico: as conferências encontraram o contador abaixo da verdade em 3 M, 4 M e no Arch em 5 M. Tudo foi corrigido pela reconciliação antes de qualquer medição, e por isso os benchmarks valem. 

[CLIQUE 3] A versão final grava primeiro uma intenção durável por dia e UUID. Só depois ativa, incrementa sem retry automático e apaga a intenção quando o incremento foi confirmado. Se sobrar intenção, o painel daquele dia responde 503 em vez de um número possivelmente errado: troca disponibilidade por exatidão. A reconciliação, com a API ociosa, recalcula as células e remove as intenções verificadas.

## 17.2 · Intenção durável, uma única contagem, painel que se recusa a mentir. ↓

*Aprofundamento · Mecanismo da versão final*

**Opcional.** Percorra o código com as setas. Pontos para perguntas: a coordenação em memória vale para uma instância de API, que é o cenário suportado; múltiplas instâncias exigiriam outro desenho. Não é transação distribuída: é detecção durável mais bloqueio do resultado suspeito.

## 17.3 · A auditoria também mudou o que conta como resultado. ↓

*Aprofundamento · Metodologia e API endurecidas*

**Opcional.** A auditoria corrigiu também o E6 original: o pool de 5 conexões para 8 clientes favorecia o Cassandra, e não havia aquecimento. Com 16 conexões e 2 rodadas descartadas, a conclusão se manteve. Isso mostra o que fazemos quando o protocolo tem um problema: corrigimos e medimos de novo, sem apagar o histórico.

## 17.4 · Exatidão tem preço: mais rodadas de Paxos por escrita. ↓

*Aprofundamento · O custo da garantia*

**Opcional, mas importante se perguntarem "quanto custa?".** Pela leitura do código: o CREATE passa de duas para quatro operações condicionais, e o painel faz uma leitura extra por dia. Como cada LWT é uma rodada de Paxos, esperamos escrita mais lenta. Os benchmarks que mostramos foram medidos antes da proteção existir; dizemos isso explicitamente. O quadro do ensaio só mostra números se houver resultado registrado; sem arquivo de resultado, aparece como não verificado.

## 18 · Agora, o sistema real.

*Demonstração ao vivo*

**⏱ 13:50–19:00 · Paulo apresenta, Pedro conduz o computador.** Antes da aula: ligar na tomada, subir bancos e API, aquecer (painel duas vezes na Comparação e Q1 uma vez). Em 5 M, a primeira consulta fria do painel no PostgreSQL pode passar do prazo do armazenamento; repita uma vez. Roteiro completo em docs/apresentacao/roteiro-demo.md.  
- Visão geral (Cassandra): semana 26/10–01/11, totais e o pico de 27/10 às 09h (campanha de varredura). [01] 
- Troque para PostgreSQL: números idênticos, tempo no banco maior. [02] 
- Filtro Alerta + severidade 5; atalho do pico. Volte para Todas. 
- Investigação Q2 com `2001:db8:bad:4::6`: página, Próxima (cursor), READ de um evento. Troque a fonte. [03] 
- **Comparação · Painel agregado (requisito R14, nunca cortar)**: 10 repetições, selo de resultado idêntico, Cassandra mais rápido. Depois Q1: PostgreSQL vence. [04] 
- Benchmarks: histórico 1 M e a comparação entre volumes; mostre Windows e Arch separados. [05]  

Se algo falhar: vá para os slides de contingência abaixo (↓) e diga que são capturas, não tela ao vivo.

## 18.2 · Contingência · captura real · Visão geral ↓

**Contingência.** Diga: "Esta é uma captura do sistema real, não a tela ao vivo." Aponte os totais, a série horária e o seletor de fonte.

## 18.3 · Contingência · captura real · Fonte PostgreSQL ↓

**Contingência.** Compare com a captura anterior: mesmos totais, tempo diferente.

## 18.4 · Contingência · captura real · Investigação ↓

**Contingência.** Explique o cursor keyset e o READ por UUID que confere o conteúdo.

## 18.5 · Contingência · captura real · Comparação ao vivo ↓

**Contingência (R14).** Se a demonstração ao vivo falhar, esta captura e o slide de resultados do E4 cobrem o requisito de mostrar a consulta que evidencia o ganho NoSQL, mas diga que não é ao vivo.

## 18.6 · Contingência · captura real · Benchmarks ↓

**Contingência.** Mostre que o dashboard lê os mesmos arquivos usados nesta apresentação.

## 19 · Não existe um banco universalmente superior. Existe a pergunta certa para cada modelo.

*Reflexão*

**⏱ 19:00–19:40 · Pedro e Paulo.** [CLIQUE 1] Pedro: onde o PostgreSQL foi superior e o que isso custa. [CLIQUE 2] Paulo: onde o Cassandra foi superior e o que isso custa. Note que "distribuição" aparece como característica não medida, de propósito. 

[CLIQUE 3] Frase de síntese, dita por um dos dois, devagar.

## 20 · O que estes resultados não dizem.

*Validade*

**⏱ 19:40–20:00 · Paulo (rápido; detalhar só se perguntarem).** Leia apenas os títulos. Frase: "Declaramos as limitações porque elas definem até onde as conclusões valem."

## 21 · Os mesmos dados. Duas arquiteturas. Respostas diferentes, porque as perguntas são diferentes.

*De volta à segunda-feira, 9h*

**⏱ 20:00 · Pedro.** O título da abertura volta, agora completo. Retome a pergunta do início. O mesmo fluxo de eventos da capa, agora com o que aprendemos: o índice B-tree encontra e entrega o evento; a partição com contador entrega a resposta pronta. 

Frase final: "Não medimos qual banco é melhor. Medimos o preço de cada resposta." Agradeça e abra para perguntas. O apêndice (→) tem tabelas completas, mapa de critérios e respostas preparadas.

## 22 · Para perguntas.

*Apêndice técnico*

Índice do apêndice. Navegue com ↓ ou clique no item. Use `Esc` para a visão geral de todos os slides.

## 22.2 · A1 · Critérios de avaliação ↔ onde está a evidência ↓

Use se o professor quiser conferir a cobertura. Pesos de docs/requirements.md (Avaliação).

## 22.3 · A2 · Perguntas prováveis (1/2) ↓

Respostas curtas preparadas. Mantenha cada uma em até 20 segundos.

## 22.4 · A2 · Perguntas prováveis (2/2) ↓

Continuação das perguntas prováveis.

## 22.5 · A3 · Campanha Windows · mediana HTTP (ms) · 1, 2 e 5 M ↓

Visão tabular completa (acessibilidade e conferência). Gerada do summary.json.

## 22.6 · A4 · Campanha Arch Linux · mediana HTTP (ms) · 5 M ↓

Tabela do Arch, separada de propósito.

## 22.7 · A5 · Campanha histórica 15/11 · 1 M · mediana HTTP (ms) ↓

A campanha que deu origem ao 21,9× histórico. Ela continua preservada sem alteração.

## 22.8 · A6 · E5 (painel 7 dias) e E6 (latência mediana, ms) ↓

Controle E5 e escritas E6 por volume e ambiente.

## 22.9 · A7 · Referências técnicas ↓

Referências citadas na documentação do projeto.

