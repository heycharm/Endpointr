import type { Pool } from "pg";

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
          NULLIF(SUM(total_tests), 0),
          2
        )
      END AS pass_rate
    FROM test_runs
    WHERE status = 'completed'
  `);

  return result.rows[0];
}

export async function getExecutionTrends(pool: Pool, days: number) {
  const result = await pool.query(
    `
      WITH date_series AS (
        SELECT generate_series(
          CURRENT_DATE - ($1::int - 1),
          CURRENT_DATE,
          INTERVAL '1 day'
        )::date AS execution_date
      ),
      daily_runs AS (
        SELECT
          created_at::date AS execution_date,
          COUNT(*)::int AS total_runs,
          COALESCE(SUM(total_tests), 0)::int AS total_tests,
          COALESCE(SUM(passed_tests), 0)::int AS passed_tests,
          COALESCE(SUM(failed_tests), 0)::int AS failed_tests,
          COALESCE(SUM(errors), 0)::int AS errors
        FROM test_runs
        WHERE status = 'completed'
          AND created_at >= CURRENT_DATE - ($1::int - 1)
        GROUP BY created_at::date
      )
      SELECT
        ds.execution_date,
        COALESCE(dr.total_runs, 0)::int AS total_runs,
        COALESCE(dr.total_tests, 0)::int AS total_tests,
        COALESCE(dr.passed_tests, 0)::int AS passed_tests,
        COALESCE(dr.failed_tests, 0)::int AS failed_tests,
        COALESCE(dr.errors, 0)::int AS errors
      FROM date_series ds
      LEFT JOIN daily_runs dr
        ON ds.execution_date = dr.execution_date
      ORDER BY ds.execution_date ASC
    `,
    [days],
  );

  return result.rows;
}

export async function getFailureDistribution(pool: Pool) {
  const result = await pool.query(`
    SELECT
      COALESCE(category, 'uncategorized') AS category,
      COUNT(*)::int AS total_failures
    FROM test_run_results
    WHERE status IN ('failed', 'error')
    GROUP BY category
    ORDER BY total_failures DESC
  `);

  return result.rows;
}
