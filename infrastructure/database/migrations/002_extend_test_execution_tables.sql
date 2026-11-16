
BEGIN;

-- Allow execution runs that are not associated with a test suite.
ALTER TABLE test_runs
    ALTER COLUMN suite_id DROP NOT NULL;

-- Identify the type and target of each execution.
ALTER TABLE test_runs
    ADD COLUMN IF NOT EXISTS source_type VARCHAR(30) NOT NULL DEFAULT 'suite',
    ADD COLUMN IF NOT EXISTS server_url TEXT,
    ADD COLUMN IF NOT EXISTS operation_id VARCHAR(255),
    ADD COLUMN IF NOT EXISTS operation_method VARCHAR(10),
    ADD COLUMN IF NOT EXISTS operation_path TEXT,
    ADD COLUMN IF NOT EXISTS errors INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS pass_rate NUMERIC(5, 2) NOT NULL DEFAULT 0;

-- Complete the individual test result records.
ALTER TABLE test_run_results
    ADD COLUMN IF NOT EXISTS duration_ms INTEGER,
    ADD COLUMN IF NOT EXISTS error TEXT,
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Ensure every detailed result belongs to a valid execution run.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'test_run_results_run_id_fkey'
          AND conrelid = 'test_run_results'::regclass
    ) THEN
        ALTER TABLE test_run_results
            ADD CONSTRAINT test_run_results_run_id_fkey
            FOREIGN KEY (run_id)
            REFERENCES test_runs(id)
            ON DELETE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_test_runs_source_type
    ON test_runs(source_type);

COMMIT;
