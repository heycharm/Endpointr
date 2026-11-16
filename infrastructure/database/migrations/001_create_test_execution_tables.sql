
CREATE TABLE IF NOT EXISTS test_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    source_type VARCHAR(30) NOT NULL DEFAULT 'openapi',
    server_url TEXT NOT NULL,

    operation_id VARCHAR(255),
    operation_method VARCHAR(10),
    operation_path TEXT,

    status VARCHAR(20) NOT NULL DEFAULT 'running'
        CHECK (status IN ('running', 'completed', 'failed')),

    total INTEGER NOT NULL DEFAULT 0,
    passed INTEGER NOT NULL DEFAULT 0,
    failed INTEGER NOT NULL DEFAULT 0,
    errors INTEGER NOT NULL DEFAULT 0,
    pass_rate NUMERIC(5, 2) NOT NULL DEFAULT 0,

    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS test_run_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    run_id UUID NOT NULL
        REFERENCES test_runs(id) ON DELETE CASCADE,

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

CREATE INDEX IF NOT EXISTS idx_test_runs_created_at
    ON test_runs(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_test_runs_status
    ON test_runs(status);

CREATE INDEX IF NOT EXISTS idx_test_run_results_run_id
    ON test_run_results(run_id);

CREATE INDEX IF NOT EXISTS idx_test_run_results_status
    ON test_run_results(status);
