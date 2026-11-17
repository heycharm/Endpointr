import { z } from "zod";

export const executionAnalyticsQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(90).default(7),
});

export type ExecutionAnalyticsQuery = z.infer<
  typeof executionAnalyticsQuerySchema
>;
