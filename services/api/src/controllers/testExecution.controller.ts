import type { Request, Response } from "express";

import { testExecutionSchema } from "../validators/testExecution.validator.js";
import { executeTestCase } from "../services/testExecution.service.js";

export async function runTestExecution(
  req: Request,
  res: Response,
): Promise<void> {
  const validation = testExecutionSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid test execution input",
      errors: validation.error.flatten(),
    });
    return;
  }

  try {
    const result = await executeTestCase(validation.data);

    res.status(200).json({
      success: true,
      result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to execute test case",
      error: error instanceof Error ? error.message : "Unexpected server error",
    });
  }
}
