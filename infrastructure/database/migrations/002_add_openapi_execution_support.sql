
BEGIN;

-- Allow test runs that are not linked to a test suite.
ALTER TABLE test_runs
    ALTER COLUMN suite_id DROP NOT NULL;

-- Add OpenAPI execution metadata.
ALTER TABLE test_runs
    ADD COLUMN IF NOT EXISTS source_type VARCHAR(30) NOT NULL DEFAULT 'suite',
    ADD COLUMN IF NOT EXISTS server_url TEXT,
    ADD COLUMN IF NOT EXISTS operation_id VARCHAR(255),
    ADD COLUMN IF NOT EXISTS operation_method VARCHAR(10),
    ADD COLUMN IF NOT EXISTS operation_path TEXT,
    ADD COLUMN IF NOT EXISTS errors INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS pass_rate NUMERIC(5, 2) NOT NULL DEFAULT 0;

-- Store individual test execution results.
CREATE TABLE IF NOT EXISTS test_run_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    run_id UUID NOT NULL REFERENCES test_runs(id) ON DELETE CASCADE,

    test_case_name VARCHAR(255) NOT NULL,
    category VARCHAR(50),
    description TEXT,

    status VARCHAR(20) NOT NULL
        CHECK (status IN ('passed', 'failed', 'error')),

    expected_status_codes INTEGER[] NOT NULL DEFAULT '{}',
    actual_status_code INTEGER,

    test_case JSONB NOT NULL DEFAULT '{}'::jsonb,
    response_headers JSONB,
    response_body JSONB,

    duration_ms INTEGER,
    error TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for execution history and result queries.
CREATE INDEX IF NOT EXISTS idx_test_runs_created_at
    ON test_runs(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_test_runs_status
    ON test_runs(status);

CREATE INDEX IF NOT EXISTS idx_test_runs_source_type
    ON test_runs(source_type);

CREATE INDEX IF NOT EXISTS idx_test_run_results_run_id
    ON test_run_results(run_id);

CREATE INDEX IF NOT EXISTS idx_test_run_results_status
    ON test_run_results(status);

COMMIT;
