# Conformidade da apresentação · 3 de dezembro de 2026

As fontes com identificador de execução estão em `benchmarks/results/`. Tempos em ms. As linhas de leitura comparam os dados usados pelos gráficos com as observações pareadas dos CSVs. O ensaio do slide 13 usou Cassandra descartável em tmpfs.

| Slide | Afirmação ou ponto do gráfico | Evidência | Estado |
|---|---|---|---|
| 1 | Cassandra 5.0.9 e PostgreSQL 17.11 recebem a mesma massa | docker-compose.yml; relatórios validate-5000000 de 24/11, 01/12 e 03/12 | Confirmado nos relatórios de exportação integral |
| 2 | Arquitetura sem mestre, particionamento por token, RF e níveis de consistência | docs/entregas/10-11-pesquisa-cassandra.md; schemas CQL; Compose | Fundamentação documental. RF=3 é ilustrativo; laboratório RF=1 |
| 3 | Índice relacional e partição Cassandra no exemplo de oito eventos | database/postgresql e database/cassandra; docs/data-model.md | Ilustração didática. Chave efetiva da projeção inclui dia |
| 4 | Campos de negócio, registro por UUID, revisão e projeções de chaves, quatro índices de consulta | backend/src/domain/mod.rs; schemas 001–003 | Conferido no código; event_date é derivado do timestamp |
| 4 | 5 M de eventos e 15.410.557 linhas Cassandra no canônico e nas três projeções da massa | manifesto de 5 M, profile_5m e validate-5000000 | Conferido; exclui amostra, contadores e tabelas de sistema |
| 5 | Svelte/Vite → Axum/Tokio → SQLx ou Scylla; CRUD, idempotência, revisão e filtros | backend/src; frontend/src; scripts/validation/test_integration.py | 10/10 testes de integração nesta verificação |
| 6 | Seed 20261109; chunks de 1.000; 28 dias; 393 dispositivos; 9.908 IPs; 20 campanhas | data/bulk/cyberguard-bulk-v1.manifest-5000000.json | Manifesto e perfil documentados |
| 6 | windows, 1,000,000 eventos, 22/22 itens | data/bulk/reports/validate-1000000-20261109T154628Z.json | Validado naquela execução |
| 6 | windows, 1,000,000 eventos, 22/22 itens | data/bulk/reports/validate-1000000-20261115T152638Z.json | Validado naquela execução |
| 6 | windows, 1,000,000 eventos, 22/22 itens | data/bulk/reports/validate-1000000-20261115T204441Z.json | Validado naquela execução |
| 6 | windows, 1,000,000 eventos, 22/22 itens | data/bulk/reports/validate-1000000-20261117T032233Z.json | Validado naquela execução |
| 6 | windows, 1,000,000 eventos, 22/22 itens | data/bulk/reports/validate-1000000-20261123T192730Z.json | Validado naquela execução |
| 6 | windows, 2,000,000 eventos, 22/22 itens | data/bulk/reports/validate-2000000-20261123T201732Z.json | Validado naquela execução |
| 6 | windows, 3,000,000 eventos, 22/22 itens | data/bulk/reports/validate-3000000-20261124T042806Z.json | Validado naquela execução |
| 6 | windows, 4,000,000 eventos, 22/22 itens | data/bulk/reports/validate-4000000-20261124T051654Z.json | Validado naquela execução |
| 6 | windows, 5,000,000 eventos, 22/22 itens | data/bulk/reports/validate-5000000-20261124T091629Z.json | Validado naquela execução |
| 6 | arch, 5,000,000 eventos, 22/22 itens | data/bulk/reports/validate-5000000-20261201T211314Z.json | Validado naquela execução |
| 6 | windows, 5,000,000 eventos, 22/22 itens, após os testes de falha do encerramento | data/bulk/reports/validate-5000000-20261203T073152Z.json | Validado nesta auditoria (leitura integral dos dois bancos, 03/12) |
| 6 | 20 M: Cassandra 20.000.000 e PostgreSQL 17.409.000 | data/bulk/reports/load-*-20000000-*.json | Checkpoints no Arch Linux; validação conjunta ausente |
| 6 | Disco em 5 M: 4,06 GB banco PostgreSQL e 1,65 GB keyspace Cassandra | 20261124T095108Z-main/environment.json | Fronteiras distintas |
| 7 | Q1 lê chaves por dispositivo e dia e busca conteúdo canônico; página até 100, seleção de até sete datas | backend/src/storage/cassandra.rs; docs/query-patterns.md | Implementado; contagem de requisições depende dos candidatos |
| 8 | 1.224.610 eventos na janela; até 2.520 células = 7 × 24 × 15 | overview_7d; backend/src/storage/cassandra.rs | 486:1 é razão de cardinalidades, não speedup |
| 9 | Protocolo histórico de leitura: cache quente, pré-aquecimento, 5 aquecimentos, 30 pares; HTTP e Server-Timing | protocol em run.json e fases dos CSVs abaixo | Confirmado para E1–E4 |
| 7–11, 15 | Windows + WSL2/Docker, 1 M, e1_read_by_id, postgresql: HTTP mediana 1.639, p25–p75 1.449–1.851, p95 2.571; banco 0.528 ms | 20261123T193439Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 1 M, e1_read_by_id, cassandra: HTTP mediana 1.76, p25–p75 1.599–2.329, p95 3.686; banco 0.733 ms | 20261123T193439Z-main/raw.csv | Recalculado |
| 10–11, 15 | e1_read_by_id, Windows + WSL2/Docker, 1 M: razão 1.07×; equivalência de 30 pares | 20261123T193439Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 1 M, q1_device_hot_page, postgresql: HTTP mediana 3.881, p25–p75 3.526–4.332, p95 5.344; banco 1.812 ms | 20261123T193439Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 1 M, q1_device_hot_page, cassandra: HTTP mediana 8.527, p25–p75 8.002–9.245, p95 9.848; banco 5.957 ms | 20261123T193439Z-main/raw.csv | Recalculado |
| 10–11, 15 | q1_device_hot_page, Windows + WSL2/Docker, 1 M: razão 2.2×; equivalência de 30 pares | 20261123T193439Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 1 M, q1_device_hot_10pages, postgresql: HTTP mediana 32.287, p25–p75 29.447–34.078, p95 37.268; banco 15.467 ms | 20261123T193439Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 1 M, q1_device_hot_10pages, cassandra: HTTP mediana 94.975, p25–p75 91.638–98.739, p95 108.875; banco 64.931 ms | 20261123T193439Z-main/raw.csv | Recalculado |
| 10–11, 15 | q1_device_hot_10pages, Windows + WSL2/Docker, 1 M: razão 2.94×; equivalência de 30 pares | 20261123T193439Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 1 M, q1_device_cold_page, postgresql: HTTP mediana 3.079, p25–p75 2.64–3.354, p95 4.439; banco 1.28 ms | 20261123T193439Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 1 M, q1_device_cold_page, cassandra: HTTP mediana 11.26, p25–p75 10.587–11.828, p95 13.141; banco 9.103 ms | 20261123T193439Z-main/raw.csv | Recalculado |
| 10–11, 15 | q1_device_cold_page, Windows + WSL2/Docker, 1 M: razão 3.66×; equivalência de 30 pares | 20261123T193439Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 1 M, q2_ip_hot_page, postgresql: HTTP mediana 4.848, p25–p75 3.958–5.532, p95 6.672; banco 2.118 ms | 20261123T193439Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 1 M, q2_ip_hot_page, cassandra: HTTP mediana 11.64, p25–p75 10.94–13.134, p95 16.437; banco 8.802 ms | 20261123T193439Z-main/raw.csv | Recalculado |
| 10–11, 15 | q2_ip_hot_page, Windows + WSL2/Docker, 1 M: razão 2.4×; equivalência de 30 pares | 20261123T193439Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 1 M, q3_alerts_page, postgresql: HTTP mediana 3.934, p25–p75 3.568–4.425, p95 5.058; banco 1.769 ms | 20261123T193439Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 1 M, q3_alerts_page, cassandra: HTTP mediana 7.974, p25–p75 7.659–8.8, p95 9.775; banco 5.339 ms | 20261123T193439Z-main/raw.csv | Recalculado |
| 10–11, 15 | q3_alerts_page, Windows + WSL2/Docker, 1 M: razão 2.03×; equivalência de 30 pares | 20261123T193439Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 1 M, overview_7d, postgresql: HTTP mediana 90.783, p25–p75 87.273–99.28, p95 110.275; banco 88.063 ms | 20261123T193439Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 1 M, overview_7d, cassandra: HTTP mediana 6.12, p25–p75 5.324–6.827, p95 9.111; banco 3.142 ms | 20261123T193439Z-main/raw.csv | Recalculado |
| 10–11, 15 | overview_7d, Windows + WSL2/Docker, 1 M: razão 14.83×; equivalência de 30 pares | 20261123T193439Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 1 M, overview_1d, postgresql: HTTP mediana 17.502, p25–p75 16.711–18.35, p95 22.21; banco 15.848 ms | 20261123T193439Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 1 M, overview_1d, cassandra: HTTP mediana 2.883, p25–p75 2.581–3.357, p95 3.859; banco 1.536 ms | 20261123T193439Z-main/raw.csv | Recalculado |
| 10–11, 15 | overview_1d, Windows + WSL2/Docker, 1 M: razão 6.07×; equivalência de 30 pares | 20261123T193439Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 1 M, overview_7d_alerts, postgresql: HTTP mediana 53.431, p25–p75 47.99–57.95, p95 60.368; banco 50.238 ms | 20261123T193439Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 1 M, overview_7d_alerts, cassandra: HTTP mediana 5.905, p25–p75 5.388–6.608, p95 7.712; banco 3.013 ms | 20261123T193439Z-main/raw.csv | Recalculado |
| 10–11, 15 | overview_7d_alerts, Windows + WSL2/Docker, 1 M: razão 9.05×; equivalência de 30 pares | 20261123T193439Z-main/raw.csv | Recalculado |
| 12 | Windows + WSL2/Docker, 1 M, pg_on_read_aggregate_7d: 82.579 ms | 20261123T193439Z-main/run.json / pg_control | Mediana recalculada; frescor prévio da view não registrado |
| 12 | Windows + WSL2/Docker, 1 M, pg_mv_read_7d: 1.545 ms | 20261123T193439Z-main/run.json / pg_control | Mediana recalculada; frescor prévio da view não registrado |
| 12 | Windows + WSL2/Docker, 1 M, pg_mv_refresh_full: 359.713 ms | 20261123T193439Z-main/run.json / pg_control | Mediana recalculada; frescor prévio da view não registrado |
| 7–11, 15 | Windows + WSL2/Docker, 2 M, e1_read_by_id, postgresql: HTTP mediana 1.674, p25–p75 1.55–1.899, p95 2.127; banco 0.526 ms | 20261123T201831Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 2 M, e1_read_by_id, cassandra: HTTP mediana 2.383, p25–p75 1.904–2.843, p95 3.692; banco 1.083 ms | 20261123T201831Z-main/raw.csv | Recalculado |
| 10–11, 15 | e1_read_by_id, Windows + WSL2/Docker, 2 M: razão 1.42×; equivalência de 30 pares | 20261123T201831Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 2 M, q1_device_hot_page, postgresql: HTTP mediana 4.152, p25–p75 3.853–4.825, p95 5.44; banco 1.92 ms | 20261123T201831Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 2 M, q1_device_hot_page, cassandra: HTTP mediana 8.206, p25–p75 7.581–8.905, p95 9.74; banco 5.581 ms | 20261123T201831Z-main/raw.csv | Recalculado |
| 10–11, 15 | q1_device_hot_page, Windows + WSL2/Docker, 2 M: razão 1.98×; equivalência de 30 pares | 20261123T201831Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 2 M, q1_device_hot_10pages, postgresql: HTTP mediana 31.748, p25–p75 30.097–34.158, p95 35.894; banco 14.861 ms | 20261123T201831Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 2 M, q1_device_hot_10pages, cassandra: HTTP mediana 90.41, p25–p75 87.377–95.335, p95 102.347; banco 58.62 ms | 20261123T201831Z-main/raw.csv | Recalculado |
| 10–11, 15 | q1_device_hot_10pages, Windows + WSL2/Docker, 2 M: razão 2.85×; equivalência de 30 pares | 20261123T201831Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 2 M, q1_device_cold_page, postgresql: HTTP mediana 3.704, p25–p75 3.331–4.149, p95 4.977; banco 1.784 ms | 20261123T201831Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 2 M, q1_device_cold_page, cassandra: HTTP mediana 12.972, p25–p75 12.554–13.3, p95 14.047; banco 10.181 ms | 20261123T201831Z-main/raw.csv | Recalculado |
| 10–11, 15 | q1_device_cold_page, Windows + WSL2/Docker, 2 M: razão 3.5×; equivalência de 30 pares | 20261123T201831Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 2 M, q2_ip_hot_page, postgresql: HTTP mediana 3.97, p25–p75 3.377–4.261, p95 5.322; banco 1.841 ms | 20261123T201831Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 2 M, q2_ip_hot_page, cassandra: HTTP mediana 10.584, p25–p75 10.18–10.961, p95 11.947; banco 7.7 ms | 20261123T201831Z-main/raw.csv | Recalculado |
| 10–11, 15 | q2_ip_hot_page, Windows + WSL2/Docker, 2 M: razão 2.67×; equivalência de 30 pares | 20261123T201831Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 2 M, q3_alerts_page, postgresql: HTTP mediana 4.008, p25–p75 3.672–4.461, p95 4.941; banco 1.719 ms | 20261123T201831Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 2 M, q3_alerts_page, cassandra: HTTP mediana 7.717, p25–p75 7.077–8.763, p95 9.958; banco 5.268 ms | 20261123T201831Z-main/raw.csv | Recalculado |
| 10–11, 15 | q3_alerts_page, Windows + WSL2/Docker, 2 M: razão 1.93×; equivalência de 30 pares | 20261123T201831Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 2 M, overview_7d, postgresql: HTTP mediana 173.476, p25–p75 161.378–203.397, p95 218.31; banco 170.743 ms | 20261123T201831Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 2 M, overview_7d, cassandra: HTTP mediana 7.931, p25–p75 6.889–11.787, p95 13.297; banco 3.635 ms | 20261123T201831Z-main/raw.csv | Recalculado |
| 10–11, 15 | overview_7d, Windows + WSL2/Docker, 2 M: razão 21.87×; equivalência de 30 pares | 20261123T201831Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 2 M, overview_1d, postgresql: HTTP mediana 42.915, p25–p75 41.16–45.75, p95 49.907; banco 40.371 ms | 20261123T201831Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 2 M, overview_1d, cassandra: HTTP mediana 4.391, p25–p75 3.781–5.12, p95 5.944; banco 2.247 ms | 20261123T201831Z-main/raw.csv | Recalculado |
| 10–11, 15 | overview_1d, Windows + WSL2/Docker, 2 M: razão 9.77×; equivalência de 30 pares | 20261123T201831Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 2 M, overview_7d_alerts, postgresql: HTTP mediana 90.429, p25–p75 86.234–96.697, p95 107.266; banco 87.846 ms | 20261123T201831Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 2 M, overview_7d_alerts, cassandra: HTTP mediana 5.875, p25–p75 5.03–6.424, p95 7.745; banco 2.915 ms | 20261123T201831Z-main/raw.csv | Recalculado |
| 10–11, 15 | overview_7d_alerts, Windows + WSL2/Docker, 2 M: razão 15.39×; equivalência de 30 pares | 20261123T201831Z-main/raw.csv | Recalculado |
| 12 | Windows + WSL2/Docker, 2 M, pg_on_read_aggregate_7d: 160.017 ms | 20261123T201831Z-main/run.json / pg_control | Mediana recalculada; frescor prévio da view não registrado |
| 12 | Windows + WSL2/Docker, 2 M, pg_mv_read_7d: 1.087 ms | 20261123T201831Z-main/run.json / pg_control | Mediana recalculada; frescor prévio da view não registrado |
| 12 | Windows + WSL2/Docker, 2 M, pg_mv_refresh_full: 640.008 ms | 20261123T201831Z-main/run.json / pg_control | Mediana recalculada; frescor prévio da view não registrado |
| 7–11, 15 | Windows + WSL2/Docker, 5 M, e1_read_by_id, postgresql: HTTP mediana 2.16, p25–p75 1.981–2.599, p95 3.104; banco 1.048 ms | 20261124T095108Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 5 M, e1_read_by_id, cassandra: HTTP mediana 2.794, p25–p75 2.479–3.128, p95 3.787; banco 1.587 ms | 20261124T095108Z-main/raw.csv | Recalculado |
| 10–11, 15 | e1_read_by_id, Windows + WSL2/Docker, 5 M: razão 1.29×; equivalência de 30 pares | 20261124T095108Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 5 M, q1_device_hot_page, postgresql: HTTP mediana 3.739, p25–p75 3.405–4.078, p95 4.868; banco 1.636 ms | 20261124T095108Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 5 M, q1_device_hot_page, cassandra: HTTP mediana 8.729, p25–p75 8.135–9.67, p95 23.4; banco 5.899 ms | 20261124T095108Z-main/raw.csv | Recalculado |
| 10–11, 15 | q1_device_hot_page, Windows + WSL2/Docker, 5 M: razão 2.33×; equivalência de 30 pares | 20261124T095108Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 5 M, q1_device_hot_10pages, postgresql: HTTP mediana 37.162, p25–p75 32.45–42.495, p95 54.324; banco 15.425 ms | 20261124T095108Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 5 M, q1_device_hot_10pages, cassandra: HTTP mediana 95.823, p25–p75 90.421–103.609, p95 111.191; banco 60.087 ms | 20261124T095108Z-main/raw.csv | Recalculado |
| 10–11, 15 | q1_device_hot_10pages, Windows + WSL2/Docker, 5 M: razão 2.58×; equivalência de 30 pares | 20261124T095108Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 5 M, q1_device_cold_page, postgresql: HTTP mediana 4.615, p25–p75 4.003–5.21, p95 5.815; banco 1.816 ms | 20261124T095108Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 5 M, q1_device_cold_page, cassandra: HTTP mediana 11.251, p25–p75 10.653–11.884, p95 14.619; banco 7.9 ms | 20261124T095108Z-main/raw.csv | Recalculado |
| 10–11, 15 | q1_device_cold_page, Windows + WSL2/Docker, 5 M: razão 2.44×; equivalência de 30 pares | 20261124T095108Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 5 M, q2_ip_hot_page, postgresql: HTTP mediana 5.312, p25–p75 4.817–5.88, p95 6.327; banco 2.229 ms | 20261124T095108Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 5 M, q2_ip_hot_page, cassandra: HTTP mediana 13.022, p25–p75 11.838–14.038, p95 15.882; banco 9.369 ms | 20261124T095108Z-main/raw.csv | Recalculado |
| 10–11, 15 | q2_ip_hot_page, Windows + WSL2/Docker, 5 M: razão 2.45×; equivalência de 30 pares | 20261124T095108Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 5 M, q3_alerts_page, postgresql: HTTP mediana 4.583, p25–p75 4.235–4.916, p95 5.536; banco 1.84 ms | 20261124T095108Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 5 M, q3_alerts_page, cassandra: HTTP mediana 8.448, p25–p75 8.15–9.534, p95 10.749; banco 5.622 ms | 20261124T095108Z-main/raw.csv | Recalculado |
| 10–11, 15 | q3_alerts_page, Windows + WSL2/Docker, 5 M: razão 1.84×; equivalência de 30 pares | 20261124T095108Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 5 M, overview_7d, postgresql: HTTP mediana 452.647, p25–p75 423.872–485.468, p95 530.026; banco 450.015 ms | 20261124T095108Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 5 M, overview_7d, cassandra: HTTP mediana 8.409, p25–p75 7.061–9.484, p95 12.467; banco 4.442 ms | 20261124T095108Z-main/raw.csv | Recalculado |
| 10–11, 15 | overview_7d, Windows + WSL2/Docker, 5 M: razão 53.83×; equivalência de 30 pares | 20261124T095108Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 5 M, overview_1d, postgresql: HTTP mediana 88.609, p25–p75 85.982–97.312, p95 103.169; banco 86.388 ms | 20261124T095108Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 5 M, overview_1d, cassandra: HTTP mediana 3.979, p25–p75 3.383–4.865, p95 5.529; banco 2.152 ms | 20261124T095108Z-main/raw.csv | Recalculado |
| 10–11, 15 | overview_1d, Windows + WSL2/Docker, 5 M: razão 22.27×; equivalência de 30 pares | 20261124T095108Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 5 M, overview_7d_alerts, postgresql: HTTP mediana 271.611, p25–p75 241.528–295.842, p95 327.487; banco 268.884 ms | 20261124T095108Z-main/raw.csv | Recalculado |
| 7–11, 15 | Windows + WSL2/Docker, 5 M, overview_7d_alerts, cassandra: HTTP mediana 8.691, p25–p75 7.932–10.824, p95 18.858; banco 5.341 ms | 20261124T095108Z-main/raw.csv | Recalculado |
| 10–11, 15 | overview_7d_alerts, Windows + WSL2/Docker, 5 M: razão 31.25×; equivalência de 30 pares | 20261124T095108Z-main/raw.csv | Recalculado |
| 12 | Windows + WSL2/Docker, 5 M, pg_on_read_aggregate_7d: 420.226 ms | 20261124T095108Z-main/run.json / pg_control | Mediana recalculada; frescor prévio da view não registrado |
| 12 | Windows + WSL2/Docker, 5 M, pg_mv_read_7d: 1.249 ms | 20261124T095108Z-main/run.json / pg_control | Mediana recalculada; frescor prévio da view não registrado |
| 12 | Windows + WSL2/Docker, 5 M, pg_mv_refresh_full: 1691.834 ms | 20261124T095108Z-main/run.json / pg_control | Mediana recalculada; frescor prévio da view não registrado |
| 12, 15 | Windows + WSL2/Docker, 1 M, padrao, postgresql create: 10.707 ms; 670.65 ops/s | 20261123T193439Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 1 M, padrao, cassandra create: 8.79 ms; 804.3 ops/s | 20261123T193439Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 1 M, padrao, postgresql update: 9.377 ms; 789.55 ops/s | 20261123T193439Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 1 M, padrao, cassandra update: 4.63 ms; 1496.5 ops/s | 20261123T193439Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 1 M, padrao, postgresql delete: 7.218 ms; 933.0 ops/s | 20261123T193439Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 1 M, padrao, cassandra delete: 6.915 ms; 1022.3 ops/s | 20261123T193439Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 1 M, antes_do_fsync, postgresql create: 4.547 ms; 1486.0 ops/s | 20261123T193718Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 1 M, antes_do_fsync, cassandra create: 8.17 ms; 868.8 ops/s | 20261123T193718Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 1 M, antes_do_fsync, postgresql update: 3.754 ms; 1869.6 ops/s | 20261123T193718Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 1 M, antes_do_fsync, cassandra update: 4.665 ms; 1536.1 ops/s | 20261123T193718Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 1 M, antes_do_fsync, postgresql delete: 3.083 ms; 2174.85 ops/s | 20261123T193718Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 1 M, antes_do_fsync, cassandra delete: 6.629 ms; 1081.5 ops/s | 20261123T193718Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 2 M, padrao, postgresql create: 10.32 ms; 675.0 ops/s | 20261123T201831Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 2 M, padrao, cassandra create: 7.977 ms; 873.8 ops/s | 20261123T201831Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 2 M, padrao, postgresql update: 9.869 ms; 752.7 ops/s | 20261123T201831Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 2 M, padrao, cassandra update: 4.505 ms; 1505.65 ops/s | 20261123T201831Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 2 M, padrao, postgresql delete: 8.777 ms; 857.95 ops/s | 20261123T201831Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 2 M, padrao, cassandra delete: 6.49 ms; 1052.9 ops/s | 20261123T201831Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 2 M, antes_do_fsync, postgresql create: 4.601 ms; 1516.9 ops/s | 20261123T202000Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 2 M, antes_do_fsync, cassandra create: 7.853 ms; 901.3 ops/s | 20261123T202000Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 2 M, antes_do_fsync, postgresql update: 3.848 ms; 1811.9 ops/s | 20261123T202000Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 2 M, antes_do_fsync, cassandra update: 4.476 ms; 1541.5 ops/s | 20261123T202000Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 2 M, antes_do_fsync, postgresql delete: 3.135 ms; 2093.15 ops/s | 20261123T202000Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 2 M, antes_do_fsync, cassandra delete: 6.419 ms; 1104.2 ops/s | 20261123T202000Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 5 M, padrao, postgresql create: 13.231 ms; 560.35 ops/s | 20261124T095108Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 5 M, padrao, cassandra create: 10.317 ms; 701.95 ops/s | 20261124T095108Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 5 M, padrao, postgresql update: 10.389 ms; 646.4 ops/s | 20261124T095108Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 5 M, padrao, cassandra update: 5.633 ms; 1186.45 ops/s | 20261124T095108Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 5 M, padrao, postgresql delete: 9.508 ms; 763.0 ops/s | 20261124T095108Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 5 M, padrao, cassandra delete: 8.292 ms; 864.85 ops/s | 20261124T095108Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 5 M, antes_do_fsync, postgresql create: 5.385 ms; 1265.4 ops/s | 20261124T095354Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 5 M, antes_do_fsync, cassandra create: 8.337 ms; 853.75 ops/s | 20261124T095354Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 5 M, antes_do_fsync, postgresql update: 4.379 ms; 1623.1 ops/s | 20261124T095354Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 5 M, antes_do_fsync, cassandra update: 4.777 ms; 1428.4 ops/s | 20261124T095354Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 5 M, antes_do_fsync, postgresql delete: 3.141 ms; 2144.9 ops/s | 20261124T095354Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Windows + WSL2/Docker, 5 M, antes_do_fsync, cassandra delete: 6.757 ms; 954.8 ops/s | 20261124T095354Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 7–11, 15 | Arch Linux, 5 M, e1_read_by_id, postgresql: HTTP mediana 0.48, p25–p75 0.33–0.571, p95 0.668; banco 0.306 ms | 20261201T213602Z-main/raw.csv | Recalculado |
| 7–11, 15 | Arch Linux, 5 M, e1_read_by_id, cassandra: HTTP mediana 0.565, p25–p75 0.5–0.63, p95 0.764; banco 0.388 ms | 20261201T213602Z-main/raw.csv | Recalculado |
| 10–11, 15 | e1_read_by_id, Arch Linux, 5 M: razão 1.18×; equivalência de 30 pares | 20261201T213602Z-main/raw.csv | Recalculado |
| 7–11, 15 | Arch Linux, 5 M, q1_device_hot_page, postgresql: HTTP mediana 1.447, p25–p75 1.356–1.484, p95 1.543; banco 1.021 ms | 20261201T213602Z-main/raw.csv | Recalculado |
| 7–11, 15 | Arch Linux, 5 M, q1_device_hot_page, cassandra: HTTP mediana 2.756, p25–p75 2.686–2.826, p95 3.034; banco 2.307 ms | 20261201T213602Z-main/raw.csv | Recalculado |
| 10–11, 15 | q1_device_hot_page, Arch Linux, 5 M: razão 1.9×; equivalência de 30 pares | 20261201T213602Z-main/raw.csv | Recalculado |
| 7–11, 15 | Arch Linux, 5 M, q1_device_hot_10pages, postgresql: HTTP mediana 14.35, p25–p75 13.707–15.445, p95 19.29; banco 9.848 ms | 20261201T213602Z-main/raw.csv | Recalculado |
| 7–11, 15 | Arch Linux, 5 M, q1_device_hot_10pages, cassandra: HTTP mediana 29.849, p25–p75 28.447–32.985, p95 36.894; banco 24.534 ms | 20261201T213602Z-main/raw.csv | Recalculado |
| 10–11, 15 | q1_device_hot_10pages, Arch Linux, 5 M: razão 2.08×; equivalência de 30 pares | 20261201T213602Z-main/raw.csv | Recalculado |
| 7–11, 15 | Arch Linux, 5 M, q1_device_cold_page, postgresql: HTTP mediana 1.593, p25–p75 1.488–1.666, p95 1.814; banco 1.055 ms | 20261201T213602Z-main/raw.csv | Recalculado |
| 7–11, 15 | Arch Linux, 5 M, q1_device_cold_page, cassandra: HTTP mediana 3.806, p25–p75 3.612–3.959, p95 4.268; banco 3.207 ms | 20261201T213602Z-main/raw.csv | Recalculado |
| 10–11, 15 | q1_device_cold_page, Arch Linux, 5 M: razão 2.39×; equivalência de 30 pares | 20261201T213602Z-main/raw.csv | Recalculado |
| 7–11, 15 | Arch Linux, 5 M, q2_ip_hot_page, postgresql: HTTP mediana 1.82, p25–p75 1.657–2.167, p95 2.479; banco 1.26 ms | 20261201T213602Z-main/raw.csv | Recalculado |
| 7–11, 15 | Arch Linux, 5 M, q2_ip_hot_page, cassandra: HTTP mediana 4.403, p25–p75 4.26–4.66, p95 5.298; banco 3.747 ms | 20261201T213602Z-main/raw.csv | Recalculado |
| 10–11, 15 | q2_ip_hot_page, Arch Linux, 5 M: razão 2.42×; equivalência de 30 pares | 20261201T213602Z-main/raw.csv | Recalculado |
| 7–11, 15 | Arch Linux, 5 M, q3_alerts_page, postgresql: HTTP mediana 1.835, p25–p75 1.635–2.044, p95 2.31; banco 1.192 ms | 20261201T213602Z-main/raw.csv | Recalculado |
| 7–11, 15 | Arch Linux, 5 M, q3_alerts_page, cassandra: HTTP mediana 3.845, p25–p75 3.497–4.254, p95 4.828; banco 3.177 ms | 20261201T213602Z-main/raw.csv | Recalculado |
| 10–11, 15 | q3_alerts_page, Arch Linux, 5 M: razão 2.1×; equivalência de 30 pares | 20261201T213602Z-main/raw.csv | Recalculado |
| 7–11, 15 | Arch Linux, 5 M, overview_7d, postgresql: HTTP mediana 396.139, p25–p75 394.783–398.704, p95 409.465; banco 395.591 ms | 20261201T213602Z-main/raw.csv | Recalculado |
| 7–11, 15 | Arch Linux, 5 M, overview_7d, cassandra: HTTP mediana 3.489, p25–p75 3.397–3.558, p95 3.77; banco 3.007 ms | 20261201T213602Z-main/raw.csv | Recalculado |
| 10–11, 15 | overview_7d, Arch Linux, 5 M: razão 113.54×; equivalência de 30 pares | 20261201T213602Z-main/raw.csv | Recalculado |
| 7–11, 15 | Arch Linux, 5 M, overview_1d, postgresql: HTTP mediana 78.669, p25–p75 77.6–84.604, p95 111.232; banco 78.259 ms | 20261201T213602Z-main/raw.csv | Recalculado |
| 7–11, 15 | Arch Linux, 5 M, overview_1d, cassandra: HTTP mediana 2.213, p25–p75 2.05–2.39, p95 3.382; banco 1.895 ms | 20261201T213602Z-main/raw.csv | Recalculado |
| 10–11, 15 | overview_1d, Arch Linux, 5 M: razão 35.55×; equivalência de 30 pares | 20261201T213602Z-main/raw.csv | Recalculado |
| 7–11, 15 | Arch Linux, 5 M, overview_7d_alerts, postgresql: HTTP mediana 242.283, p25–p75 236.255–254.04, p95 275.689; banco 241.822 ms | 20261201T213602Z-main/raw.csv | Recalculado |
| 7–11, 15 | Arch Linux, 5 M, overview_7d_alerts, cassandra: HTTP mediana 3.529, p25–p75 3.44–3.605, p95 4.161; banco 2.998 ms | 20261201T213602Z-main/raw.csv | Recalculado |
| 10–11, 15 | overview_7d_alerts, Arch Linux, 5 M: razão 68.65×; equivalência de 30 pares | 20261201T213602Z-main/raw.csv | Recalculado |
| 12 | Arch Linux, 5 M, pg_on_read_aggregate_7d: 411.544 ms | 20261201T213602Z-main/run.json / pg_control | Mediana recalculada; frescor prévio da view não registrado |
| 12 | Arch Linux, 5 M, pg_mv_read_7d: 1.119 ms | 20261201T213602Z-main/run.json / pg_control | Mediana recalculada; frescor prévio da view não registrado |
| 12 | Arch Linux, 5 M, pg_mv_refresh_full: 1520.727 ms | 20261201T213602Z-main/run.json / pg_control | Mediana recalculada; frescor prévio da view não registrado |
| 12, 15 | Arch Linux, 5 M, padrao, postgresql create: 2.974 ms; 2555.4 ops/s | 20261201T213602Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Arch Linux, 5 M, padrao, cassandra create: 3.467 ms; 2078.15 ops/s | 20261201T213602Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Arch Linux, 5 M, padrao, postgresql update: 2.515 ms; 2694.75 ops/s | 20261201T213602Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Arch Linux, 5 M, padrao, cassandra update: 2.092 ms; 3397.95 ops/s | 20261201T213602Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Arch Linux, 5 M, padrao, postgresql delete: 1.851 ms; 3809.3 ops/s | 20261201T213602Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Arch Linux, 5 M, padrao, cassandra delete: 2.658 ms; 2842.95 ops/s | 20261201T213602Z-main/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Arch Linux, 5 M, antes_do_fsync, postgresql create: 2.768 ms; 2486.45 ops/s | 20261201T213757Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Arch Linux, 5 M, antes_do_fsync, cassandra create: 3.586 ms; 1983.85 ops/s | 20261201T213757Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Arch Linux, 5 M, antes_do_fsync, postgresql update: 2.119 ms; 3285.35 ops/s | 20261201T213757Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Arch Linux, 5 M, antes_do_fsync, cassandra update: 2.2 ms; 3047.2 ops/s | 20261201T213757Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Arch Linux, 5 M, antes_do_fsync, postgresql delete: 1.559 ms; 4252.3 ops/s | 20261201T213757Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 12, 15 | Arch Linux, 5 M, antes_do_fsync, cassandra delete: 2.674 ms; 2641.55 ops/s | 20261201T213757Z-durability/raw_writes.csv e run.json | Latência recalculada; vazão conferida no resumo |
| 13 | Schema 003; intenção durável; transição condicional vencedora; sem retry do contador; coordenação local por dia | database/cassandra/003_rollup_guard.cql; backend/src/storage/cassandra.rs | Conferido no código de um processo de API |
| 13 | Recuperação de CREATE/DELETE por ID, retenção de intenção incerta, falha fechada | scripts/validation/test_recovery.py | Passou nesta verificação |
| 13 | 24 painéis HTTP 200 sob 32 sequências CRUD; intenção persistente produz 503 rollup_pending | evidencias/ensaio-release.txt, MIXED e PERSISTENT | Observado no release com SHA-256 37fff340… |
| 13 | CREATE, 8 clientes: mediana 12.04 → 19.58; p95 15.3 → 64.91 ms | evidencias/ensaio-release.txt | Saída TOTAL do executor recuperada e confrontada com o relatório final. 80 amostras por variante; latências individuais indisponíveis |
| 13 | DELETE, 8 clientes: mediana 10.23 → 16.66; p95 13.36 → 79.78 ms | evidencias/ensaio-release.txt | Saída TOTAL do executor recuperada e confrontada com o relatório final. 80 amostras por variante; latências individuais indisponíveis |
| 13 | PUT, 8 clientes: mediana 7.17 → 7.95; p95 10.22 → 11.6 ms | evidencias/ensaio-release.txt | Saída TOTAL do executor recuperada e confrontada com o relatório final. 80 amostras por variante; latências individuais indisponíveis |
| 13 | Painel semanal, 8 clientes: mediana 5.6 → 8.4; p95 8.96 → 15.91 ms | evidencias/ensaio-release.txt | Saída TOTAL do executor recuperada e confrontada com o relatório final. 80 amostras por variante; latências individuais indisponíveis |
| 14 | Conferir massa = 5.000.000 nos dois bancos; painel semanal devolve resultado idêntico em 10 pares | src/assets/capturas/visao-geral.png; teste de interface em 03/12 | Observado no dashboard |
| 14 | Q1/Q2/Q3, página 2 e detalhes nos dois bancos; campanhas de benchmarks exibidas | Teste de interface no Chrome em 03/12; scripts/validation/check_api.py | Observado com os serviços ativos |
| 15 | Vantagens por padrão de acesso e durabilidade; limite de um nó; sem inferência de capacidade horizontal | E1–E6 históricos acima; ensaio isolado do slide 13 | Conclusões restritas aos ambientes e configurações medidos |
| 6 | 393 dispositivos, 9.908 IPs, 410.557 alertas em 5 M | manifest-5000000.json / profiles / 5000000 | Perfil sintético da campanha |
| 13 | Na carga de 3,000,000 eventos faltavam 4 incrementos em 4 células | data/bulk/reports/rollup-reconcile-20261124T043205Z.json | Correção histórica documentada |
| 13 | Na carga de 4,000,000 eventos faltavam 2 incrementos em 2 células | data/bulk/reports/rollup-reconcile-20261124T052132Z.json | Correção histórica documentada |
| 13 | Na carga de 5,000,000 eventos faltavam 35 incrementos em 32 células | data/bulk/reports/rollup-reconcile-20261201T212204Z.json | Correção histórica documentada |
| 8 | Eventos cobertos pelo painel semanal em 1,000,000: 244,881 | 20261123T193439Z-main/raw.csv, items | Conferido nos pares da campanha |
| 8 | Eventos cobertos pelo painel semanal em 2,000,000: 489,346 | 20261123T201831Z-main/raw.csv, items | Conferido nos pares da campanha |
| 8 | Eventos cobertos pelo painel semanal em 5,000,000: 1,224,610 | 20261124T095108Z-main/raw.csv, items | Conferido nos pares da campanha |
| 11 | Réplica semanal 5 M: 52.05× | benchmarks\results\20261124T095430Z-main\raw.csv | Recalculado nos CSVs |
| 15 | Windows + WSL2/Docker, E6 padrao: razões PG/CS de CREATE, PUT e DELETE 1.282, 1.844, 1.147 | 20261124T095108Z-main/raw_writes.csv | Derivado das medianas verificadas |
| 15 | Windows + WSL2/Docker, E6 antes_do_fsync: razões PG/CS de CREATE, PUT e DELETE 0.646, 0.917, 0.465 | 20261124T095354Z-durability/raw_writes.csv | Derivado das medianas verificadas |
| 15 | Arch Linux, E6 padrao: razões PG/CS de CREATE, PUT e DELETE 0.858, 1.202, 0.696 | 20261201T213602Z-main/raw_writes.csv | Derivado das medianas verificadas |
| 15 | Arch Linux, E6 antes_do_fsync: razões PG/CS de CREATE, PUT e DELETE 0.772, 0.963, 0.583 | 20261201T213757Z-durability/raw_writes.csv | Derivado das medianas verificadas |
| 13 | 5.000.024 registros ativos, 10.101 células, zero diferença, zero intenção pendente após os testes | data/bulk/reports/rollup-check-20261203T071437Z.json | Reconciliação estrita em simulação nesta auditoria |
| 14 | READ por UUID idêntico ao item da página nos dois bancos; Q1 e Q3 idênticos na comparação; seleção de cenários 24/11 e 01/12 | Validação interativa no Chrome; capturas investigacao.png, comparacao.png e benchmarks.png | Conferido na interface |
| 14 | A página inicial cabe em 390 px e exibe alerta ao interromper uma requisição de overview | Chrome em viewport 390 × 844; interrupção apenas no cliente de teste | Verificado |
| 13 | Binário em execução e fontes do checkout correspondem ao release validado | /api/runtime; scripts/run_api.py::backend_sha256; evidencias/ensaio-release.txt | SHA-256 binário 37fff340ce4006da6b0e6fed89a2547cdd5c0fc93be85b8335690fa4be9776ff; fontes 97f132c8a3a9ce748e4e15ed9987bcb0c16ea24588c74aa475864568faddea3a |
| 2 | Origens em Bigtable e Dynamo; coordenador, replicação, gossip e quóruns | [Arquitetura Apache Cassandra](https://cassandra.apache.org/doc/latest/cassandra/architecture/overview.html) e [distribuição e consistência](https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html) | Documentado pela Apache |
| 1–15 | Animação começa na entrada, retorno reinicia, R repete; movimento reduzido e impressão preservam o estado final | evidencias/entrega.json e AUDITORIA.md | Testado no HTML offline em 1920 × 1080 e 1366 × 768 |
| 1–15 | PDF com 15 páginas; PDF anotado com 30, com 15 seções de notas | export/CyberGuard_Reveal*.pdf | Páginas contadas e texto extraído com PyMuPDF |
| 6 | Validacao integral da massa atual de 5.000.000 em cada banco | data/bulk/reports/validate-5000000-20261203T073152Z.json | 22/22 verificacoes aprovadas |
| 1-15 | Auditoria automatica da ultima renderizacao | tmp/auditoria-encerramento-build/auditoria-movimento.json | 15 slides e zero falhas |
