import type { Request, Response } from "express";

import { testBatchExecutionSchema } from "../validators/testBatchExecution.validator.js";
import { executeTestBatch } from "../services/testBatchExecution.service.js";

export async function runTestBatch(req: Request, res: Response): Promise<void> {
  const validation = testBatchExecutionSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid batch execution input",
      errors: validation.error.flatten(),
    });
    return;
  }

  try {
    const result = await executeTestBatch(validation.data.testCases);

    res.status(200).json({
      success: true,
      message: "Batch execution completed",
      result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to execute test batch",
      error: error instanceof Error ? error.message : "Unexpected server error",
    });
  }
}
