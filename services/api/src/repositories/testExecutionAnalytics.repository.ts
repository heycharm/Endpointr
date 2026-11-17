import type { Pool } from "pg";

// 1. Dashboard overview metrics
export async function getExecutionOverview(pool: Pool) {
  const result = await pool.query(`
    SELECT
      COUNT(*)::int AS total_runs,
      COALESCE(SUM(total_tests), 0)::int AS total_tests,
      COALESCE(SUM(passed_tests), 0)::int AS passed_tests,
      COALESCE(SUM(failed_tests), 0)::int AS failed_tests,
      COALESCE(SUM(errors), 0)::int AS errors,
      CASE
        WHEN COALESCE(SUM(total_tests), 0) = 0 THEN 0
        ELSE ROUND(
          SUM(passed_tests)::numeric * 100 /
          SUM(total_tests), 2
        )
      END AS pass_rate
    FROM test_runs
    WHERE status = 'completed'
  `);

  return result.rows[0];
}

// 2. Daily execution trends
export async function getExecutionTrends(pool: Pool, days: number) {
  const result = await pool.query(
    `
      WITH date_series AS (
        SELECT generate_series(
          CURRENT_DATE - ($1::int - 1),
          CURRENT_DATE,
          INTERVAL '1 day'
        )::date AS execution_date
      )
      SELECT
        ds.execution_date,
        COUNT(tr.id)::int AS total_runs,
        COALESCE(SUM(tr.total_tests), 0)::int AS total_tests,
        COALESCE(SUM(tr.passed_tests), 0)::int AS passed_tests,
        COALESCE(SUM(tr.failed_tests), 0)::int AS failed_tests,
        COALESCE(SUM(tr.errors), 0)::int AS errors
      FROM date_series ds
      LEFT JOIN test_runs tr
        ON tr.created_at::date = ds.execution_date
        AND tr.status = 'completed'
      GROUP BY ds.execution_date
      ORDER BY ds.execution_date ASC
    `,
    [days],
  );

  return result.rows;
}

// 3. Failure distribution by test category
export async function getFailureDistribution(pool: Pool) {
  const result = await pool.query(`
    SELECT
      COALESCE(NULLIF(category, ''), 'Uncategorized') AS category,
      COUNT(*) FILTER (WHERE status = 'failed')::int AS failed,
      COUNT(*) FILTER (WHERE status = 'error')::int AS errors,
      COUNT(*)::int AS total_failures
    FROM test_run_results
    WHERE status IN ('failed', 'error')
    GROUP BY COALESCE(NULLIF(category, ''), 'Uncategorized')
    ORDER BY total_failures DESC
  `);

  return result.rows;
}
