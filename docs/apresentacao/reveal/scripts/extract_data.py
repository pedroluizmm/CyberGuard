"""Gera src/data/resultados.json a partir das evidências versionadas do CyberGuard.

Nenhum número da apresentação é digitado à mão: medianas, quartis, razões,
validações, células do rollup e checkpoints vêm de

  * benchmarks/results/summary.json             campanhas, controle E5, escritas E6
  * benchmarks/results/<run>/raw.csv            30 medições brutas por operação e banco
  * benchmarks/results/<run>/environment.json   hardware, versões e limites
  * data/bulk/cyberguard-bulk-v1.manifest-5000000.json   gerador e mistura de cenários
  * data/bulk/reports/*.json                    validação 22/22, rollup, cargas (inclusive 20 M)

Uso (a partir da raiz do repositório ou de qualquer pasta):
    python docs/apresentacao/reveal/scripts/extract_data.py

O script só lê arquivos. Não acessa bancos nem altera resultados.
"""
from __future__ import annotations

import csv
import json
import statistics
from pathlib import Path

HERE = Path(__file__).resolve().parent
DECK = HERE.parent
ROOT = DECK.parents[2]
RESULTS = ROOT / "benchmarks/results"
REPORTS = ROOT / "data/bulk/reports"
OUT = DECK / "src/data/resultados.json"

SHORT = {
    "e1_read_by_id": "READ por UUID",
    "q1_device_hot_page": "Q1 dispositivo · página de 100",
    "q1_device_hot_10pages": "Q1 dispositivo · 10 páginas",
    "q1_device_cold_page": "Q1 dispositivo pouco ativo",
    "q2_ip_hot_page": "Q2 IP de campanha · página",
    "q3_alerts_page": "Q3 alertas sev. 3 · página",
    "overview_7d": "Painel · 7 dias",
    "overview_1d": "Painel · 1 dia",
    "overview_7d_alerts": "Painel · 7 dias, só alertas",
}


def load(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def rel(path: Path) -> str:
    return path.relative_to(ROOT).as_posix()


def stats(values: list[float]) -> dict:
    v = sorted(values)
    q = statistics.quantiles(v, n=4, method="inclusive")
    return {"n": len(v), "median": round(statistics.median(v), 3), "p25": round(q[0], 3), "p75": round(q[2], 3),
            "min": v[0], "max": v[-1]}


def raw_measures(run_id: str, operation: str) -> dict:
    """Medições brutas (phase=measure) de uma operação, por banco, na ordem gravada."""
    out: dict[str, dict] = {}
    with (RESULTS / run_id / "raw.csv").open(encoding="utf-8") as fh:
        for row in csv.DictReader(fh):
            if row["operation"] != operation or row["phase"] != "measure":
                continue
            src = out.setdefault(row["source"], {"http": [], "db": []})
            src["http"].append(float(row["http_ms"]))
            src["db"].append(float(row["db_ms"]) if row["db_ms"] else None)
    for src in out.values():
        src["stats_http"] = stats(src["http"])
    return out


def point(p: dict) -> dict:
    return {
        "n": p["logical_events"], "faster": p["faster"], "ratio": p["ratio"], "equivalent": p["equivalent"],
        "iqr_separated": p["iqr_separated"], "covered": p.get("covered_events"),
        "pg": {**p["postgresql"]["http"], "db": p["postgresql"]["db_median"]},
        "cs": {**p["cassandra"]["http"], "db": p["cassandra"]["db_median"]},
        "replicates": p.get("replicates", []),
    }


def campaign(summary: dict, name: str) -> dict:
    c = summary["campaigns"][name]
    sc = c["scale"]
    sizes = []
    for entry in c["sizes"]:
        main = entry["main"]
        env = main["environment"]
        pg, cs = env.get("postgresql") or {}, env.get("cassandra") or {}
        du = cs.get("du_bytes") or {}
        phase = (main.get("cache") or {}).get("read_phase") or {}
        sizes.append({
            "n": entry["logical_events"],
            "main_run": main["run_id"],
            "durability_run": (entry.get("durability") or {}).get("run_id"),
            "replicates": entry.get("replicates", []), "pilots": entry.get("pilots", []),
            "protocol": {k: main["protocol"].get(k) for k in ("warmup", "runs", "prewarm_passes", "order",
                                                                "cassandra_read_concurrency",
                                                                "postgres_synchronous_commit")},
            "host": env.get("host"), "docker": env.get("docker"),
            "containers": {k: {kk: vv for kk, vv in v.items() if kk in ("mem_limit", "image", "mem_limit_bytes")}
                           for k, v in (env.get("containers") or {}).items()},
            "pg_version": (pg.get("version") or "").split(" on ")[0],
            "cs_version": cs.get("version"),
            "pg_settings": pg.get("settings"), "cs_settings": cs.get("settings"),
            "storage": {"pg_database_bytes": pg.get("database_bytes"), "pg_events_bytes": pg.get("events_total_bytes"),
                        "cs_keyspace_bytes": du.get("/var/lib/cassandra/data/cyberguard"),
                        "cs_system_bytes": du.get("/var/lib/cassandra/data/system"),
                        "cs_commitlog_bytes": du.get("/var/lib/cassandra/commitlog")},
            "cache": {"pg_hit_ratio": (phase.get("postgresql_shared_buffers") or {}).get("hit_ratio"),
                      "cs_key_cache_hit_ratio": (phase.get("cassandra_key_cache") or {}).get("hit_ratio"),
                      "disk_read_bytes": phase.get("disk_read_bytes")},
        })
    return {
        "sizes": sizes,
        "ops": [{"id": op["id"], "exp": op["experiment"], "label": SHORT.get(op["id"], op["title"]),
                 "class": op["class"], "points": [point(p) for p in op["points"]]} for op in sc["operations"]],
        "control": sc["control"], "writes": sc["writes"],
    }


def historic(summary: dict) -> dict:
    def ops(run):
        return [{"id": o["id"], "exp": o["experiment"], "label": SHORT.get(o["id"], o["title"]),
                 "ratio": o["ratio"], "faster": o["faster"], "equivalent": o["equivalent"],
                 "pg": {k: o["sources"]["postgresql"]["http"][k] for k in ("median", "p25", "p75", "p95")},
                 "cs": {k: o["sources"]["cassandra"]["http"][k] for k in ("median", "p25", "p75", "p95")},
                 "pg_db": o["sources"]["postgresql"]["db"]["median"],
                 "cs_db": o["sources"]["cassandra"]["db"]["median"]} for o in run["operations"]]

    ctrl = summary["main"]["pg_control"]
    return {
        "main_run": summary["main"]["run_id"], "n1_run": summary["n1"]["run_id"],
        "writes_run": summary["writes"]["run_id"], "durability_run": summary["durability"]["run_id"],
        "main": ops(summary["main"]), "n1": ops(summary["n1"]),
        "control": {k: ctrl[k]["stats"]["median"] for k in ("pg_on_read_aggregate_7d", "pg_mv_read_7d",
                                                             "pg_mv_refresh_full")},
        "writes": {cfg: {op: {src: {"median": v[src]["latency"]["median"], "p25": v[src]["latency"]["p25"],
                                    "p75": v[src]["latency"]["p75"],
                                    "ops_s": v[src]["throughput_ops_s"]["median"]}
                              for src in ("postgresql", "cassandra")}
                         for op, v in summary[cfg]["writes"]["ops"].items()}
                   for cfg in ("writes", "durability")},
    }


def bulk() -> dict:
    manifest_path = ROOT / "data/bulk/cyberguard-bulk-v1.manifest-5000000.json"
    m = load(manifest_path)
    profile = m["profiles"]["5000000"] if isinstance(m["profiles"], dict) else m["profiles"][-1]

    # A data do arquivo não identifica o host nem a versão ensaiada.
    catalog = load(OUT.parents[2] / "evidencias/campanhas-historicas.json")
    environments = {name: env for env, names in catalog.items() for name in names}
    validations = []
    for path in sorted(REPORTS.glob("validate-*.json")):
        if path.name not in environments:
            continue
        r = load(path)
        if r.get("target_events", 0) < 1_000_000:
            continue
        validations.append({"n": r["target_events"], "passed": sum(1 for c in r["checks"] if c["pass"]),
                            "total": len(r["checks"]), "ok": r.get("passed"), "file": rel(path),
                            "finished": r.get("finished_at_utc"),
                            "env": environments[path.name]})
    rollups = []
    for path in sorted(REPORTS.glob("rollup-check-*.json")):
        if path.name not in environments:
            continue
        r = load(path)
        rollups.append({"events": r["truth_events"], "cells": r["truth_cells"], "delta_events": r["delta_events"],
                        "delta_cells": r["delta_cells"], "pg_equal": r["postgresql_equal_to_cassandra_truth"],
                        "file": rel(path), "env": environments[path.name]})
    drifts = []
    for path in sorted(REPORTS.glob("rollup-reconcile-*.json")):
        if path.name not in environments:
            continue
        r = load(path)
        # Desvio real: contador abaixo da verdade (exclui o backfill inicial, com contador vazio,
        # e o +1 provocado pela versão antiga de test_recovery.py, documentado em docs/consistency.md).
        if r.get("apply") and 0 < r["counter_events_before"] < r["truth_events"]:
            drifts.append({"events": r["truth_events"], "delta_events": r["delta_events"],
                           "delta_cells": r["delta_cells"], "after_ok": r["counters_equal_truth_after"],
                           "file": rel(path), "env": environments[path.name]})
    big = {}
    for path in sorted(REPORTS.glob("load-*-20000000-*.json")):
        r = load(path)
        big[r["source"]] = {"checkpoint": r["checkpoint_completed_events"], "stopped": r.get("stopped"),
                            "interrupted": r.get("interrupted"), "file": rel(path),
                            "finished": r.get("finished_at_utc")}
    v5 = load(next(p for p in sorted(REPORTS.glob("validate-5000000-2026112*.json"))))
    parts = v5["cassandra"]["partitions_measured"]
    return {
        "manifest": rel(manifest_path), "dataset": m["dataset"], "seed": m["seed"],
        "generator_version": m["generator_version"], "window": m["window"], "chunk_size": m["chunk_size"],
        "id_algorithm": m["id_algorithm"], "devices": m["world"]["devices"],
        "device_groups": m["world"]["device_groups"], "campaigns": len(m["world"]["campaigns"]),
        "profile_5m": {k: profile[k] for k in ("logical_events", "alert_events", "expected_cassandra_live_rows",
                                               "by_category", "by_severity", "by_scenario", "ip_family",
                                               "distinct_devices", "distinct_source_ips", "events_per_date")},
        "validations": validations, "rollups": rollups, "drifts": drifts, "load_20m": big,
        "sample_events": v5["postgresql"]["other_events"],
        "pg_rows_5m": v5["postgresql"]["events_table_rows"],
        "cs_live_rows_5m": v5["cassandra"]["dataset_live_rows"],
        "partitions_5m": {k: {kk: v[kk] for kk in ("partitions", "p50_rows", "p99_rows", "max_rows")}
                          for k, v in parts.items()},
        "pg_index_bytes_5m": v5["postgresql_storage"]["index_bytes"],
        "pg_tables_5m": {t["relname"]: t["total_bytes"] for t in v5["postgresql_storage"]["tables"]},
        "pg_first_page_plans_5m": {k: {"node": v["nodes"][-1]["Node Type"], "index": v["nodes"][-1].get("Index Name"),
                                       "rows": v["nodes"][-1]["Actual Rows"], "execution_ms": v["execution_ms"]}
                                   for k, v in v5["postgresql_storage"]["first_page_plans"].items()},
        "cs_tables_5m": {k.split(".")[-1]: int(v["Space used (live)"])
                         for k, v in v5["cassandra_storage"]["tablestats"].items()},
        "cs_du_5m": v5["cassandra_storage"]["du_bytes"],
        "run_commits": {r: load(RESULTS / r / "environment.json").get("git", {}).get("commit")
                        for r in ("20261115T053008Z-main", "20261124T095108Z-main", "20261201T213602Z-main")},
        "validation_5m_file": rel(next(p for p in sorted(REPORTS.glob("validate-5000000-2026112*.json")))),
    }


def main() -> None:
    summary = load(RESULTS / "summary.json")
    windows = campaign(summary, "escala")
    arch = campaign(summary, "escala-arch")
    w5 = next(s for s in windows["sizes"] if s["n"] == 5_000_000)
    a5 = arch["sizes"][0]
    raw = {
        "windows_5m_overview_7d": raw_measures(w5["main_run"], "overview_7d"),
        "arch_5m_overview_7d": raw_measures(a5["main_run"], "overview_7d"),
        "windows_5m_q1_page": raw_measures(w5["main_run"], "q1_device_hot_page"),
    }
    data = {
        "_aviso": "Gerado por scripts/extract_data.py a partir de evidências versionadas; não editar à mão.",
        "generated_from": ["benchmarks/results/summary.json", "benchmarks/results/<run>/raw.csv",
                           "data/bulk/reports", "data/bulk/cyberguard-bulk-v1.manifest-5000000.json"],
        "summary_generated_at": summary.get("generated_at"),
        "excluded_runs": summary.get("excluded_runs", []),
        "windows": windows, "arch": arch, "historic": historic(summary), "raw": raw, "bulk": bulk(),
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    e4 = next(o for o in windows["ops"] if o["id"] == "overview_7d")["points"][-1]
    a4 = next(o for o in arch["ops"] if o["id"] == "overview_7d")["points"][-1]
    print(f"PASS: {OUT.relative_to(ROOT).as_posix()} · E4 7d 5 M Windows {e4['ratio']}x · Arch {a4['ratio']}x")


if __name__ == "__main__":
    main()
