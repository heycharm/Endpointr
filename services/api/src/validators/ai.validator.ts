import { z } from "zod";

export const failureCategorySchema = z.enum([
  "Authentication",
  "Authorization",
  "Validation",
  "Server Error",
  "Client Error",
  "Network Error",
  "Timeout",
  "Database Error",
  "Unexpected Response",
  "Unknown",
]);

export const confidenceLevelSchema = z.enum(["low", "medium", "high"]);

export const failureRootCauseSchema = z.object({
  cause: z.string().min(1).max(1000),
  confidence: confidenceLevelSchema,
  evidence: z.string().min(1).max(2000),
});

export const failureAnalysisSchema = z.object({
  summary: z.string().min(1).max(2000),
  failureCategory: failureCategorySchema,
  explanation: z.string().min(1).max(5000),
  rootCauses: z.array(failureRootCauseSchema).max(10),
  recommendedFixes: z.array(z.string().min(1).max(2000)).max(15),
  debuggingSteps: z.array(z.string().min(1).max(2000)).max(15),
  confidence: confidenceLevelSchema,
  supportingEvidence: z.array(z.string().min(1).max(2000)).max(20),
});



export const analyzeExecutionParamsSchema = z.object({
  runId: z.string().uuid(),
});

export const analyzeTestResultParamsSchema = z.object({
  runId: z.string().uuid(),
  resultId: z.string().uuid(),
});

export type FailureCategory = z.infer<typeof failureCategorySchema>;

export type ConfidenceLevel = z.infer<typeof confidenceLevelSchema>;

export type FailureRootCause = z.infer<typeof failureRootCauseSchema>;

export type FailureAnalysisResult = z.infer<typeof failureAnalysisSchema>;

export type AnalyzeExecutionParams = z.infer<
  typeof analyzeExecutionParamsSchema
>;

export type AnalyzeTestResultParams = z.infer<
  typeof analyzeTestResultParamsSchema
>;
