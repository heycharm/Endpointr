import type { Pool } from "pg";
import type { TestExecutionHistoryQuery } from "../validators/testExecutionHistory.validator.js";

export async function getExecutionHistory(
  pool: Pool,
  userId: string,
  filters: TestExecutionHistoryQuery,
) {
  const { page, limit, status, sourceType } = filters;
  const offset = (page - 1) * limit;

  const conditions: string[] = ["user_id = $1"];
  const values: unknown[] = [userId];

  if (status) {
    values.push(status);
    conditions.push(`status = $${values.length}`);
  }

  if (sourceType) {
    values.push(sourceType);
    conditions.push(`source_type = $${values.length}`);
  }

  const whereClause = `WHERE ${conditions.join(" AND ")}`;

  const countResult = await pool.query(
    `
      SELECT COUNT(*)::int AS total
      FROM test_runs
      ${whereClause}
    `,
    values,
  );

  const total = countResult.rows[0].total;

  const dataResult = await pool.query(
    `
      SELECT *
      FROM test_runs
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${values.length + 1}
      OFFSET $${values.length + 2}
    `,
    [...values, limit, offset],
  );

  return {
    data: dataResult.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getExecutionById(
  pool: Pool,
  userId: string,
  runId: string,
) {
  const runResult = await pool.query(
    `
      SELECT *
      FROM test_runs
      WHERE id = $1 AND user_id = $2
    `,
    [runId, userId],
  );

  if (!runResult.rows.length) {
    return null;
  }

  const results = await pool.query(
    `
      SELECT *
      FROM test_run_results
      WHERE run_id = $1
      ORDER BY created_at ASC, id ASC
    `,
    [runId],
  );

  return {
    ...runResult.rows[0],
    results: results.rows,
  };
}

export async function deleteExecutionById(
  pool: Pool,
  userId: string,
  runId: string,
) {
  const result = await pool.query(
    `
      DELETE FROM test_runs
      WHERE id = $1 AND user_id = $2
      RETURNING id
    `,
    [runId, userId],
  );

  return result.rowCount === 1;
}
