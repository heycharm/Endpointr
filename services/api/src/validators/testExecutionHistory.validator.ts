import { z } from "zod";

export const testExecutionHistoryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.enum(["pending", "running", "completed", "failed"]).optional(),
  sourceType: z.enum(["single", "batch", "openapi"]).optional(),
});

export const runIdSchema = z.string().uuid();

export type TestExecutionHistoryQuery = z.infer<
  typeof testExecutionHistoryQuerySchema
>;
