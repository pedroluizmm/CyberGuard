-- Durable intent recorded before a lifecycle transition can affect the rollup.
CREATE TABLE IF NOT EXISTS cyberguard.rollup_pending_by_day (
    event_date date,
    event_id uuid,
    PRIMARY KEY ((event_date), event_id)
);
