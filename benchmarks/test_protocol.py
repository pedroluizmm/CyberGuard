"""Regression checks for publication gates, without measuring a database."""
from copy import deepcopy
from types import SimpleNamespace
import unittest
from unittest.mock import patch

import run_benchmarks as bench
from run_scale_point import pending_compactions


class ProtocolTest(unittest.TestCase):
    def test_e5_and_complete_paired_samples_are_required(self):
        args = SimpleNamespace(suite="main", runs=1, refresh_runs=1)
        ops = [{"id": "read"}]
        rows = [dict(operation="read", iteration=0, phase="measure", source=s,
                     digest="equal", status=200, db_ms=1) for s in bench.SOURCES]
        control = {k: {"raw_ms": [1]} for k in (
            "pg_on_read_aggregate_7d", "pg_mv_read_7d", "pg_mv_refresh_full")}
        run = {"pg_control": dict(control, equivalent=True)}
        self.assertTrue(bench.complete_run(run, args, ops, rows, False))
        self.assertFalse(bench.complete_run({}, args, ops, rows, False))
        self.assertFalse(bench.complete_run(run, args, ops, rows[:1], False))
        self.assertFalse(bench.complete_run(run, args, ops, [rows[0], dict(rows[1], db_ms=None)], False))
        self.assertFalse(bench.complete_run(run, args, ops, [rows[0], dict(rows[1], digest="other")], False))

    def test_e6_requires_clean_window_and_successful_rounds(self):
        args = SimpleNamespace(suite="writes", write_events=1, write_runs=1, write_warmup=0)
        rounds = [dict(run=0, source=source, **{op: {"successes": 1, "errors": 0}
                       for op in ("create", "update", "delete")}) for source in bench.SOURCES]
        writes = {"rounds": rounds, "window_total_after_cleanup": dict.fromkeys(bench.SOURCES, 0)}
        self.assertTrue(bench.complete_run({"writes": writes}, args, [], [], True))
        broken = deepcopy(writes)
        broken["window_total_after_cleanup"]["cassandra"] = None
        self.assertFalse(bench.complete_run({"writes": broken}, args, [], [], True))
        broken = deepcopy(writes)
        broken["rounds"][0]["update"]["errors"] = 1
        self.assertFalse(bench.complete_run({"writes": broken}, args, [], [], True))

    @patch("run_benchmarks.window_total", return_value=0)
    def test_e6_records_round_duration_and_successes(self, _total):
        status = {"POST": 201, "PUT": 200, "DELETE": 204}
        client = SimpleNamespace(request=lambda method, *a: (status[method], b"", 1, None))
        args = SimpleNamespace(write_warmup=0, write_runs=1, write_events=2, write_concurrency=1)
        rows, summary = bench.run_writes(args, client, "regression")
        self.assertEqual(len(rows), 12)
        self.assertTrue(all(row["event_id"] for row in rows))
        for round in summary["rounds"]:
            for operation in ("create", "update", "delete"):
                result = round[operation]
                self.assertEqual(result["attempted"], 2)
                self.assertEqual(result["successes"], 2)
                self.assertEqual(result["throughput_ops_s"], 2 / result["wall_s"])

    def test_absent_server_timing_is_not_zero(self):
        client = SimpleNamespace(request=lambda *a: (200, b"{}", 3, None))
        _, http, db, _, _ = bench.execute(client, {"path": lambda *a: "/"}, "postgresql", 0)
        self.assertEqual(http, 3)
        self.assertIsNone(db)

    @patch("reconcile_rollup.pending_rollup", return_value=iter(()))
    @patch("reconcile_rollup.postgresql_truth", return_value={"first": 2, "last": 3})
    @patch("reconcile_rollup.cassandra_truth", return_value=({"first": 2, "last": 3}, {"active": 5}))
    @patch("reconcile_rollup.cassandra_counters", return_value={"first": 3, "last": 2})
    def test_equal_grand_totals_do_not_hide_cell_drift(self, *_):
        with self.assertRaises(SystemExit):
            bench.check_strict(None)

    @patch("run_scale_point.subprocess.run")
    def test_unknown_compaction_state_is_distinct_from_zero(self, run):
        run.return_value = SimpleNamespace(returncode=1, stdout=b"pending tasks: 0")
        self.assertIsNone(pending_compactions())
        run.return_value = SimpleNamespace(returncode=0, stdout=b"unrecognized")
        self.assertIsNone(pending_compactions())
        run.return_value = SimpleNamespace(returncode=0, stdout=b"pending tasks: 0")
        self.assertEqual(pending_compactions(), 0)


if __name__ == "__main__":
    unittest.main()
