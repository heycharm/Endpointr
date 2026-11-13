import type { TestExecutionInput } from "../validators/testExecution.validator.js";
import { executeTestCase } from "./testExecution.service.js";

export interface BatchExecutionResult {
  total: number;
  passed: number;
  failed: number;
  errors: number;
  passRate: number;
  results: Awaited<ReturnType<typeof executeTestCase>>[];
}

export async function executeTestBatch(
  testCases: TestExecutionInput[],
): Promise<BatchExecutionResult> {
  const results: BatchExecutionResult["results"] = [];

  // Execute test cases sequentially.
  for (const testCase of testCases) {
    const result = await executeTestCase(testCase);
    results.push(result);
  }

  const passed = results.filter((result) => result.status === "passed").length;

  const failed = results.filter((result) => result.status === "failed").length;

  const errors = results.filter((result) => result.status === "error").length;

  const total = results.length;

  return {
    total,
    passed,
    failed,
    errors,
    passRate: total > 0 ? Number(((passed / total) * 100).toFixed(2)) : 0,
    results,
  };
}
