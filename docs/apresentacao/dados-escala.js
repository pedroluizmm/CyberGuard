// Gerado por docs/apresentacao/dados_slides.py a partir das evidências; não editar à mão.
window.ESCALA = {
 "arch_e4": {
  "n": 5000000,
  "ratio": 113.54,
  "postgresql": 396.139,
  "cassandra": 3.489
 },
 "generated_from": [
  "benchmarks/results/summary.json",
  "data/bulk/reports"
 ],
 "sizes": [
  1000000,
  2000000,
  5000000
 ],
 "ops": [
  {
   "id": "e1_read_by_id",
   "exp": "E1",
   "label": "READ por UUID",
   "class": "chave",
   "points": [
    {
     "n": 1000000,
     "pg": 1.639,
     "cs": 1.76,
     "pg_db": 0.528,
     "cs_db": 0.733,
     "faster": "postgresql",
     "ratio": 1.07,
     "covered": null,
     "equivalent": true,
     "replicates": []
    },
    {
     "n": 2000000,
     "pg": 1.674,
     "cs": 2.383,
     "pg_db": 0.526,
     "cs_db": 1.083,
     "faster": "postgresql",
     "ratio": 1.42,
     "covered": null,
     "equivalent": true,
     "replicates": [
      {
       "run_id": "20261123T202101Z-main",
       "postgresql": 2.351,
       "cassandra": 2.886,
       "faster": "postgresql",
       "ratio": 1.23
      },
      {
       "run_id": "20261124T034929Z-main",
       "postgresql": 1.584,
       "cassandra": 1.897,
       "faster": "postgresql",
       "ratio": 1.2
      }
     ]
    },
    {
     "n": 5000000,
     "pg": 2.16,
     "cs": 2.794,
     "pg_db": 1.048,
     "cs_db": 1.587,
     "faster": "postgresql",
     "ratio": 1.29,
     "covered": null,
     "equivalent": true,
     "replicates": [
      {
       "run_id": "20261124T095430Z-main",
       "postgresql": 1.191,
       "cassandra": 1.246,
       "faster": "postgresql",
       "ratio": 1.05
      }
     ]
    }
   ]
  },
  {
   "id": "q1_device_hot_page",
   "exp": "E2",
   "label": "Q1 dispositivo, página 100",
   "class": "pagina_fixa",
   "points": [
    {
     "n": 1000000,
     "pg": 3.881,
     "cs": 8.527,
     "pg_db": 1.812,
     "cs_db": 5.957,
     "faster": "postgresql",
     "ratio": 2.2,
     "covered": 13478,
     "equivalent": true,
     "replicates": []
    },
    {
     "n": 2000000,
     "pg": 4.152,
     "cs": 8.206,
     "pg_db": 1.92,
     "cs_db": 5.581,
     "faster": "postgresql",
     "ratio": 1.98,
     "covered": 27136,
     "equivalent": true,
     "replicates": [
      {
       "run_id": "20261123T202101Z-main",
       "postgresql": 5.426,
       "cassandra": 10.8,
       "faster": "postgresql",
       "ratio": 1.99
      },
      {
       "run_id": "20261124T034929Z-main",
       "postgresql": 3.545,
       "cassandra": 7.422,
       "faster": "postgresql",
       "ratio": 2.09
      }
     ]
    },
    {
     "n": 5000000,
     "pg": 3.739,
     "cs": 8.729,
     "pg_db": 1.636,
     "cs_db": 5.899,
     "faster": "postgresql",
     "ratio": 2.33,
     "covered": 67624,
     "equivalent": true,
     "replicates": [
      {
       "run_id": "20261124T095430Z-main",
       "postgresql": 3.51,
       "cassandra": 8.394,
       "faster": "postgresql",
       "ratio": 2.39
      }
     ]
    }
   ]
  },
  {
   "id": "q1_device_hot_10pages",
   "exp": "E2",
   "label": "Q1 10 páginas (1.000)",
   "class": "pagina_fixa",
   "points": [
    {
     "n": 1000000,
     "pg": 32.287,
     "cs": 94.975,
     "pg_db": 15.467,
     "cs_db": 64.931,
     "faster": "postgresql",
     "ratio": 2.94,
     "covered": 13478,
     "equivalent": true,
     "replicates": []
    },
    {
     "n": 2000000,
     "pg": 31.748,
     "cs": 90.41,
     "pg_db": 14.861,
     "cs_db": 58.62,
     "faster": "postgresql",
     "ratio": 2.85,
     "covered": 27136,
     "equivalent": true,
     "replicates": [
      {
       "run_id": "20261123T202101Z-main",
       "postgresql": 37.341,
       "cassandra": 99.531,
       "faster": "postgresql",
       "ratio": 2.67
      },
      {
       "run_id": "20261124T034929Z-main",
       "postgresql": 38.279,
       "cassandra": 91.038,
       "faster": "postgresql",
       "ratio": 2.38
      }
     ]
    },
    {
     "n": 5000000,
     "pg": 37.162,
     "cs": 95.823,
     "pg_db": 15.425,
     "cs_db": 60.087,
     "faster": "postgresql",
     "ratio": 2.58,
     "covered": 67624,
     "equivalent": true,
     "replicates": [
      {
       "run_id": "20261124T095430Z-main",
       "postgresql": 33.416,
       "cassandra": 91.32,
       "faster": "postgresql",
       "ratio": 2.73
      }
     ]
    }
   ]
  },
  {
   "id": "q1_device_cold_page",
   "exp": "E2",
   "label": "Q1 dispositivo pouco ativo",
   "class": "resposta_crescente",
   "points": [
    {
     "n": 1000000,
     "pg": 3.079,
     "cs": 11.26,
     "pg_db": 1.28,
     "cs_db": 9.103,
     "faster": "postgresql",
     "ratio": 3.66,
     "covered": 54,
     "equivalent": true,
     "replicates": []
    },
    {
     "n": 2000000,
     "pg": 3.704,
     "cs": 12.972,
     "pg_db": 1.784,
     "cs_db": 10.181,
     "faster": "postgresql",
     "ratio": 3.5,
     "covered": 113,
     "equivalent": true,
     "replicates": [
      {
       "run_id": "20261123T202101Z-main",
       "postgresql": 4.486,
       "cassandra": 13.579,
       "faster": "postgresql",
       "ratio": 3.03
      },
      {
       "run_id": "20261124T034929Z-main",
       "postgresql": 4.239,
       "cassandra": 14.349,
       "faster": "postgresql",
       "ratio": 3.38
      }
     ]
    },
    {
     "n": 5000000,
     "pg": 4.615,
     "cs": 11.251,
     "pg_db": 1.816,
     "cs_db": 7.9,
     "faster": "postgresql",
     "ratio": 2.44,
     "covered": 317,
     "equivalent": true,
     "replicates": [
      {
       "run_id": "20261124T095430Z-main",
       "postgresql": 4.938,
       "cassandra": 12.105,
       "faster": "postgresql",
       "ratio": 2.45
      }
     ]
    }
   ]
  },
  {
   "id": "q2_ip_hot_page",
   "exp": "E3",
   "label": "Q2 IP de campanha",
   "class": "pagina_fixa",
   "points": [
    {
     "n": 1000000,
     "pg": 4.848,
     "cs": 11.64,
     "pg_db": 2.118,
     "cs_db": 8.802,
     "faster": "postgresql",
     "ratio": 2.4,
     "covered": 11522,
     "equivalent": true,
     "replicates": []
    },
    {
     "n": 2000000,
     "pg": 3.97,
     "cs": 10.584,
     "pg_db": 1.841,
     "cs_db": 7.7,
     "faster": "postgresql",
     "ratio": 2.67,
     "covered": 23124,
     "equivalent": true,
     "replicates": [
      {
       "run_id": "20261123T202101Z-main",
       "postgresql": 3.855,
       "cassandra": 9.919,
       "faster": "postgresql",
       "ratio": 2.57
      },
      {
       "run_id": "20261124T034929Z-main",
       "postgresql": 4.857,
       "cassandra": 12.143,
       "faster": "postgresql",
       "ratio": 2.5
      }
     ]
    },
    {
     "n": 5000000,
     "pg": 5.312,
     "cs": 13.022,
     "pg_db": 2.229,
     "cs_db": 9.369,
     "faster": "postgresql",
     "ratio": 2.45,
     "covered": 57694,
     "equivalent": true,
     "replicates": [
      {
       "run_id": "20261124T095430Z-main",
       "postgresql": 4.762,
       "cassandra": 12.884,
       "faster": "postgresql",
       "ratio": 2.71
      }
     ]
    }
   ]
  },
  {
   "id": "q3_alerts_page",
   "exp": "E3",
   "label": "Q3 alertas severidade 3",
   "class": "pagina_fixa",
   "points": [
    {
     "n": 1000000,
     "pg": 3.934,
     "cs": 7.974,
     "pg_db": 1.769,
     "cs_db": 5.339,
     "faster": "postgresql",
     "ratio": 2.03,
     "covered": 2476,
     "equivalent": true,
     "replicates": []
    },
    {
     "n": 2000000,
     "pg": 4.008,
     "cs": 7.717,
     "pg_db": 1.719,
     "cs_db": 5.268,
     "faster": "postgresql",
     "ratio": 1.93,
     "covered": 4929,
     "equivalent": true,
     "replicates": [
      {
       "run_id": "20261123T202101Z-main",
       "postgresql": 3.79,
       "cassandra": 8.097,
       "faster": "postgresql",
       "ratio": 2.14
      },
      {
       "run_id": "20261124T034929Z-main",
       "postgresql": 4.427,
       "cassandra": 8.693,
       "faster": "postgresql",
       "ratio": 1.96
      }
     ]
    },
    {
     "n": 5000000,
     "pg": 4.583,
     "cs": 8.448,
     "pg_db": 1.84,
     "cs_db": 5.622,
     "faster": "postgresql",
     "ratio": 1.84,
     "covered": 12285,
     "equivalent": true,
     "replicates": [
      {
       "run_id": "20261124T095430Z-main",
       "postgresql": 4.499,
       "cassandra": 8.744,
       "faster": "postgresql",
       "ratio": 1.94
      }
     ]
    }
   ]
  },
  {
   "id": "overview_7d",
   "exp": "E4",
   "label": "Painel 7 dias",
   "class": "agregacao",
   "points": [
    {
     "n": 1000000,
     "pg": 90.783,
     "cs": 6.12,
     "pg_db": 88.063,
     "cs_db": 3.142,
     "faster": "cassandra",
     "ratio": 14.83,
     "covered": 244881,
     "equivalent": true,
     "replicates": []
    },
    {
     "n": 2000000,
     "pg": 173.476,
     "cs": 7.931,
     "pg_db": 170.743,
     "cs_db": 3.635,
     "faster": "cassandra",
     "ratio": 21.87,
     "covered": 489346,
     "equivalent": true,
     "replicates": [
      {
       "run_id": "20261123T202101Z-main",
       "postgresql": 197.558,
       "cassandra": 5.52,
       "faster": "cassandra",
       "ratio": 35.79
      },
      {
       "run_id": "20261124T034929Z-main",
       "postgresql": 162.876,
       "cassandra": 4.837,
       "faster": "cassandra",
       "ratio": 33.67
      }
     ]
    },
    {
     "n": 5000000,
     "pg": 452.647,
     "cs": 8.409,
     "pg_db": 450.015,
     "cs_db": 4.442,
     "faster": "cassandra",
     "ratio": 53.83,
     "covered": 1224610,
     "equivalent": true,
     "replicates": [
      {
       "run_id": "20261124T095430Z-main",
       "postgresql": 459.043,
       "cassandra": 8.819,
       "faster": "cassandra",
       "ratio": 52.05
      }
     ]
    }
   ]
  },
  {
   "id": "overview_1d",
   "exp": "E4",
   "label": "Painel 1 dia",
   "class": "agregacao",
   "points": [
    {
     "n": 1000000,
     "pg": 17.502,
     "cs": 2.883,
     "pg_db": 15.848,
     "cs_db": 1.536,
     "faster": "cassandra",
     "ratio": 6.07,
     "covered": 48193,
     "equivalent": true,
     "replicates": []
    },
    {
     "n": 2000000,
     "pg": 42.915,
     "cs": 4.391,
     "pg_db": 40.371,
     "cs_db": 2.247,
     "faster": "cassandra",
     "ratio": 9.77,
     "covered": 96707,
     "equivalent": true,
     "replicates": [
      {
       "run_id": "20261123T202101Z-main",
       "postgresql": 44.007,
       "cassandra": 3.892,
       "faster": "cassandra",
       "ratio": 11.31
      },
      {
       "run_id": "20261124T034929Z-main",
       "postgresql": 23.763,
       "cassandra": 2.223,
       "faster": "cassandra",
       "ratio": 10.69
      }
     ]
    },
    {
     "n": 5000000,
     "pg": 88.609,
     "cs": 3.979,
     "pg_db": 86.388,
     "cs_db": 2.152,
     "faster": "cassandra",
     "ratio": 22.27,
     "covered": 241493,
     "equivalent": true,
     "replicates": [
      {
       "run_id": "20261124T095430Z-main",
       "postgresql": 90.826,
       "cassandra": 4.488,
       "faster": "cassandra",
       "ratio": 20.24
      }
     ]
    }
   ]
  },
  {
   "id": "overview_7d_alerts",
   "exp": "E4",
   "label": "Painel 7 dias, só alertas",
   "class": "agregacao",
   "points": [
    {
     "n": 1000000,
     "pg": 53.431,
     "cs": 5.905,
     "pg_db": 50.238,
     "cs_db": 3.013,
     "faster": "cassandra",
     "ratio": 9.05,
     "covered": 19758,
     "equivalent": true,
     "replicates": []
    },
    {
     "n": 2000000,
     "pg": 90.429,
     "cs": 5.875,
     "pg_db": 87.846,
     "cs_db": 2.915,
     "faster": "cassandra",
     "ratio": 15.39,
     "covered": 39265,
     "equivalent": true,
     "replicates": [
      {
       "run_id": "20261123T202101Z-main",
       "postgresql": 114.334,
       "cassandra": 6.623,
       "faster": "cassandra",
       "ratio": 17.26
      },
      {
       "run_id": "20261124T034929Z-main",
       "postgresql": 65.252,
       "cassandra": 3.946,
       "faster": "cassandra",
       "ratio": 16.54
      }
     ]
    },
    {
     "n": 5000000,
     "pg": 271.611,
     "cs": 8.691,
     "pg_db": 268.884,
     "cs_db": 5.341,
     "faster": "cassandra",
     "ratio": 31.25,
     "covered": 98997,
     "equivalent": true,
     "replicates": [
      {
       "run_id": "20261124T095430Z-main",
       "postgresql": 299.71,
       "cassandra": 7.83,
       "faster": "cassandra",
       "ratio": 38.28
      }
     ]
    }
   ]
  }
 ],
 "control": [
  {
   "logical_events": 1000000,
   "pg_on_read_aggregate_7d": 82.579,
   "pg_mv_read_7d": 1.545,
   "pg_mv_refresh_full": 359.713,
   "cassandra_rollup_db_7d": 3.142
  },
  {
   "logical_events": 2000000,
   "pg_on_read_aggregate_7d": 160.017,
   "pg_mv_read_7d": 1.087,
   "pg_mv_refresh_full": 640.008,
   "cassandra_rollup_db_7d": 3.635
  },
  {
   "logical_events": 5000000,
   "pg_on_read_aggregate_7d": 420.226,
   "pg_mv_read_7d": 1.249,
   "pg_mv_refresh_full": 1691.834,
   "cassandra_rollup_db_7d": 4.442
  }
 ],
 "writes": [
  {
   "logical_events": 1000000,
   "config": "padrao",
   "run_id": "20261123T193439Z-main",
   "create": {
    "postgresql": {
     "median_ms": 10.707,
     "ops_s": 670.65
    },
    "cassandra": {
     "median_ms": 8.79,
     "ops_s": 804.3
    }
   },
   "update": {
    "postgresql": {
     "median_ms": 9.377,
     "ops_s": 789.55
    },
    "cassandra": {
     "median_ms": 4.63,
     "ops_s": 1496.5
    }
   },
   "delete": {
    "postgresql": {
     "median_ms": 7.218,
     "ops_s": 933.0
    },
    "cassandra": {
     "median_ms": 6.915,
     "ops_s": 1022.3
    }
   }
  },
  {
   "logical_events": 1000000,
   "config": "antes_do_fsync",
   "run_id": "20261123T193718Z-durability",
   "create": {
    "postgresql": {
     "median_ms": 4.547,
     "ops_s": 1486.0
    },
    "cassandra": {
     "median_ms": 8.17,
     "ops_s": 868.8
    }
   },
   "update": {
    "postgresql": {
     "median_ms": 3.754,
     "ops_s": 1869.6
    },
    "cassandra": {
     "median_ms": 4.665,
     "ops_s": 1536.1
    }
   },
   "delete": {
    "postgresql": {
     "median_ms": 3.083,
     "ops_s": 2174.85
    },
    "cassandra": {
     "median_ms": 6.629,
     "ops_s": 1081.5
    }
   }
  },
  {
   "logical_events": 2000000,
   "config": "padrao",
   "run_id": "20261123T201831Z-main",
   "create": {
    "postgresql": {
     "median_ms": 10.32,
     "ops_s": 675.0
    },
    "cassandra": {
     "median_ms": 7.977,
     "ops_s": 873.8
    }
   },
   "update": {
    "postgresql": {
     "median_ms": 9.869,
     "ops_s": 752.7
    },
    "cassandra": {
     "median_ms": 4.505,
     "ops_s": 1505.65
    }
   },
   "delete": {
    "postgresql": {
     "median_ms": 8.777,
     "ops_s": 857.95
    },
    "cassandra": {
     "median_ms": 6.49,
     "ops_s": 1052.9
    }
   }
  },
  {
   "logical_events": 2000000,
   "config": "antes_do_fsync",
   "run_id": "20261123T202000Z-durability",
   "create": {
    "postgresql": {
     "median_ms": 4.601,
     "ops_s": 1516.9
    },
    "cassandra": {
     "median_ms": 7.853,
     "ops_s": 901.3
    }
   },
   "update": {
    "postgresql": {
     "median_ms": 3.848,
     "ops_s": 1811.9
    },
    "cassandra": {
     "median_ms": 4.476,
     "ops_s": 1541.5
    }
   },
   "delete": {
    "postgresql": {
     "median_ms": 3.135,
     "ops_s": 2093.15
    },
    "cassandra": {
     "median_ms": 6.419,
     "ops_s": 1104.2
    }
   }
  },
  {
   "logical_events": 5000000,
   "config": "padrao",
   "run_id": "20261124T095108Z-main",
   "create": {
    "postgresql": {
     "median_ms": 13.231,
     "ops_s": 560.35
    },
    "cassandra": {
     "median_ms": 10.317,
     "ops_s": 701.95
    }
   },
   "update": {
    "postgresql": {
     "median_ms": 10.389,
     "ops_s": 646.4
    },
    "cassandra": {
     "median_ms": 5.633,
     "ops_s": 1186.45
    }
   },
   "delete": {
    "postgresql": {
     "median_ms": 9.508,
     "ops_s": 763.0
    },
    "cassandra": {
     "median_ms": 8.292,
     "ops_s": 864.85
    }
   }
  },
  {
   "logical_events": 5000000,
   "config": "antes_do_fsync",
   "run_id": "20261124T095354Z-durability",
   "create": {
    "postgresql": {
     "median_ms": 5.385,
     "ops_s": 1265.4
    },
    "cassandra": {
     "median_ms": 8.337,
     "ops_s": 853.75
    }
   },
   "update": {
    "postgresql": {
     "median_ms": 4.379,
     "ops_s": 1623.1
    },
    "cassandra": {
     "median_ms": 4.777,
     "ops_s": 1428.4
    }
   },
   "delete": {
    "postgresql": {
     "median_ms": 3.141,
     "ops_s": 2144.9
    },
    "cassandra": {
     "median_ms": 6.757,
     "ops_s": 954.8
    }
   }
  }
 ],
 "storage": [
  {
   "n": 1000000,
   "pg_database_bytes": 799110835,
   "pg_events_bytes": 697516032,
   "cs_keyspace_bytes": 330411810
  },
  {
   "n": 2000000,
   "pg_database_bytes": 1591178931,
   "pg_events_bytes": 1397063680,
   "cs_keyspace_bytes": 662434619
  },
  {
   "n": 5000000,
   "pg_database_bytes": 4060837555,
   "pg_events_bytes": 3588169728,
   "cs_keyspace_bytes": 1654048924
  }
 ],
 "power": [
  {
   "n": 1000000,
   "on_ac_power": false,
   "battery": 62
  },
  {
   "n": 2000000,
   "on_ac_power": false,
   "battery": 26
  },
  {
   "n": 5000000,
   "on_ac_power": false,
   "battery": 77
  }
 ],
 "cache": [
  {
   "n": 1000000,
   "pg": 1.0,
   "cs": 0.9885,
   "disk_read_bytes": {
    "cyberguard-api": 0,
    "cyberguard-postgresql-1": 0,
    "cyberguard-cassandra-1": 0
   }
  },
  {
   "n": 2000000,
   "pg": 1.0,
   "cs": 0.9706,
   "disk_read_bytes": {
    "cyberguard-api": 4000,
    "cyberguard-postgresql-1": 0,
    "cyberguard-cassandra-1": 10000000
   }
  },
  {
   "n": 5000000,
   "pg": 1.0,
   "cs": 0.9471,
   "disk_read_bytes": {
    "cyberguard-api": 0,
    "cyberguard-postgresql-1": 10000000,
    "cyberguard-cassandra-1": 94000000
   }
  }
 ],
 "loads": [
  {
   "source": "cassandra",
   "target": 1000000,
   "created": 900000,
   "reused": 0,
   "seconds": 1516.36,
   "rate": 593.5,
   "build": "debug",
   "stopped": false,
   "file": "load-cassandra-1000000-20261109T151715Z.json"
  },
  {
   "source": "cassandra",
   "target": 2000000,
   "created": 1000000,
   "reused": 0,
   "seconds": 1318.84,
   "rate": 758.2,
   "build": "release",
   "stopped": false,
   "file": "load-cassandra-2000000-20261123T194438Z.json"
  },
  {
   "source": "cassandra",
   "target": 3000000,
   "created": 185000,
   "reused": 0,
   "seconds": 301.94,
   "rate": 612.7,
   "build": "release",
   "stopped": true,
   "file": "load-cassandra-3000000-20261124T035045Z.json"
  },
  {
   "source": "cassandra",
   "target": 3000000,
   "created": 814992,
   "reused": 8,
   "seconds": 1306.28,
   "rate": 623.9,
   "build": "release",
   "stopped": false,
   "file": "load-cassandra-3000000-20261124T035604Z.json"
  },
  {
   "source": "cassandra",
   "target": 4000000,
   "created": 999996,
   "reused": 4,
   "seconds": 1663.24,
   "rate": 601.2,
   "build": "release",
   "stopped": false,
   "file": "load-cassandra-4000000-20261124T043352Z.json"
  },
  {
   "source": "cassandra",
   "target": 5000000,
   "created": 1000000,
   "reused": 0,
   "seconds": 1658.99,
   "rate": 602.8,
   "build": "release",
   "stopped": false,
   "file": "load-cassandra-5000000-20261124T052354Z.json"
  },
  {
   "source": "postgresql",
   "target": 1000000,
   "created": 900000,
   "reused": 0,
   "seconds": 1716.59,
   "rate": 524.3,
   "build": "debug",
   "stopped": false,
   "file": "load-postgresql-1000000-20261109T144838Z.json"
  },
  {
   "source": "postgresql",
   "target": 2000000,
   "created": 1000000,
   "reused": 0,
   "seconds": 1617.55,
   "rate": 618.2,
   "build": "release",
   "stopped": false,
   "file": "load-postgresql-2000000-20261123T194438Z.json"
  },
  {
   "source": "postgresql",
   "target": 3000000,
   "created": 193000,
   "reused": 0,
   "seconds": 302.02,
   "rate": 639.0,
   "build": "release",
   "stopped": true,
   "file": "load-postgresql-3000000-20261124T035045Z.json"
  },
  {
   "source": "postgresql",
   "target": 3000000,
   "created": 807000,
   "reused": 0,
   "seconds": 1391.09,
   "rate": 580.1,
   "build": "release",
   "stopped": false,
   "file": "load-postgresql-3000000-20261124T035604Z.json"
  },
  {
   "source": "postgresql",
   "target": 4000000,
   "created": 1000000,
   "reused": 0,
   "seconds": 1877.16,
   "rate": 532.7,
   "build": "release",
   "stopped": false,
   "file": "load-postgresql-4000000-20261124T043352Z.json"
  },
  {
   "source": "postgresql",
   "target": 5000000,
   "created": 1000000,
   "reused": 0,
   "seconds": 1892.98,
   "rate": 528.3,
   "build": "release",
   "stopped": false,
   "file": "load-postgresql-5000000-20261124T052354Z.json"
  }
 ],
 "validations": {
  "10000": {
   "passed": 22,
   "total": 22,
   "file": "validate-10000-20261109T144039Z.json",
   "seconds": 23.6
  },
  "100000": {
   "passed": 22,
   "total": 22,
   "file": "validate-100000-20261109T144814Z.json",
   "seconds": 37.6
  },
  "1000000": {
   "passed": 22,
   "total": 22,
   "file": "validate-1000000-20261123T192730Z.json",
   "seconds": 185.2
  },
  "2000000": {
   "passed": 22,
   "total": 22,
   "file": "validate-2000000-20261123T201732Z.json",
   "seconds": 346.0
  },
  "3000000": {
   "passed": 22,
   "total": 22,
   "file": "validate-3000000-20261124T042806Z.json",
   "seconds": 522.8
  },
  "4000000": {
   "passed": 22,
   "total": 22,
   "file": "validate-4000000-20261124T051654Z.json",
   "seconds": 693.4
  },
  "5000000": {
   "passed": 22,
   "total": 22,
   "file": "validate-5000000-20261124T091629Z.json",
   "seconds": 3974.3
  }
 },
 "rollups": [
  {
   "events": 1000024,
   "cells": 9978,
   "deltas": 0,
   "pg_equal": true,
   "file": "rollup-check-20261123T192828Z.json"
  },
  {
   "events": 2000024,
   "cells": 10092,
   "deltas": 0,
   "pg_equal": true,
   "file": "rollup-check-20261123T201826Z.json"
  },
  {
   "events": 3000024,
   "cells": 10100,
   "deltas": 4,
   "pg_equal": true,
   "file": "rollup-check-20261124T043009Z.json"
  },
  {
   "events": 3000024,
   "cells": 10100,
   "deltas": 0,
   "pg_equal": true,
   "file": "rollup-check-20261124T043342Z.json"
  },
  {
   "events": 4000024,
   "cells": 10101,
   "deltas": 2,
   "pg_equal": true,
   "file": "rollup-check-20261124T051913Z.json"
  },
  {
   "events": 4000024,
   "cells": 10101,
   "deltas": 0,
   "pg_equal": true,
   "file": "rollup-check-20261124T052344Z.json"
  },
  {
   "events": 5000024,
   "cells": 10101,
   "deltas": 0,
   "pg_equal": true,
   "file": "rollup-check-20261124T093254Z.json"
  }
 ],
 "runs": {
  "1000000": {
   "main": "20261123T193439Z-main",
   "durability": "20261123T193718Z-durability"
  },
  "2000000": {
   "main": "20261123T201831Z-main",
   "durability": "20261123T202000Z-durability"
  },
  "5000000": {
   "main": "20261124T095108Z-main",
   "durability": "20261124T095354Z-durability"
  }
 }
};
