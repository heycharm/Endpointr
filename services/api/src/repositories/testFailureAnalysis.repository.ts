import type { Pool } from "pg";
import type { ExecutionFailureAnalysis } from "../services/ai/failureAnalysis.service.js";

export async function saveFailureAnalysis(
  pool: Pool,
  userId: string,
  runId: string,
  analysis: ExecutionFailureAnalysis,
  resultId?: string,
) {
  // Verify that the execution belongs to the authenticated user.
  const executionResult = await pool.query(
    `SELECT id FROM test_runs
     WHERE id = $1 AND user_id = $2`,
    [runId, userId],
  );

  if (!executionResult.rows.length) {
    return null;
  }

  // If this is a test-specific analysis, verify that the result
  // belongs to the supplied execution.
  if (resultId) {
    const testResult = await pool.query(
      `SELECT id FROM test_run_results
       WHERE id = $1 AND run_id = $2`,
      [resultId, runId],
    );

    if (!testResult.rows.length) {
      return null;
    }
  }

  const analysisData = JSON.stringify(analysis);

  let result;

  if (resultId) {
    result = await pool.query(
      `INSERT INTO test_failure_analyses
        (run_id, result_id, analysis_data)
       VALUES ($1, $2, $3::jsonb)
       ON CONFLICT (run_id, result_id)
       WHERE result_id IS NOT NULL
       DO UPDATE SET
         analysis_data = EXCLUDED.analysis_data,
         updated_at = NOW()
       RETURNING *`,
      [runId, resultId, analysisData],
    );
  } else {
    result = await pool.query(
      `INSERT INTO test_failure_analyses
        (run_id, result_id, analysis_data)
       VALUES ($1, NULL, $2::jsonb)
       ON CONFLICT (run_id)
       WHERE result_id IS NULL
       DO UPDATE SET
         analysis_data = EXCLUDED.analysis_data,
         updated_at = NOW()
       RETURNING *`,
      [runId, analysisData],
    );
  }

  return result.rows[0];
}

export async function getFailureAnalysis(
  pool: Pool,
  userId: string,
  runId: string,
  resultId?: string,
) {
  const values: unknown[] = [runId, userId];

  let resultCondition = "analysis.result_id IS NULL";

  if (resultId) {
    values.push(resultId);
    resultCondition = `analysis.result_id = $${values.length}`;
  }

  const result = await pool.query(
    `SELECT analysis.*
     FROM test_failure_analyses analysis
     INNER JOIN test_runs execution
       ON execution.id = analysis.run_id
     WHERE analysis.run_id = $1
       AND execution.user_id = $2
       AND ${resultCondition}
     LIMIT 1`,
    values,
  );

  return result.rows[0] ?? null;
}
