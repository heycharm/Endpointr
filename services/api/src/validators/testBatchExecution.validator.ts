import { z } from "zod";
import { testExecutionSchema } from "./testExecution.validator.js";

export const testBatchExecutionSchema = z.object({
  testCases: z
    .array(testExecutionSchema)
    .min(1, "At least one test case is required")
    .max(20, "A maximum of 20 test cases is allowed"),
});

export type TestBatchExecutionInput = z.infer<typeof testBatchExecutionSchema>;
