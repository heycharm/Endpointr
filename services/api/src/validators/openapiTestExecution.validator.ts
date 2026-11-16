import { z } from "zod";

const openAPIParameterSchema = z.object({
  name: z.string().min(1),
  location: z.string(),
  required: z.boolean().default(false),
  description: z.string().nullable().optional(),
  schema_definition: z.record(z.string(), z.unknown()).optional(),
});

const openAPIOperationSchema = z.object({
  operation_id: z.string().nullable().optional(),
  method: z.string().min(1),
  path: z.string().min(1),
  summary: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  parameters: z.array(openAPIParameterSchema).default([]),
  request_body: z.record(z.string(), z.unknown()).nullable().optional(),
  responses: z.record(z.string(), z.unknown()).default({}),
  security: z.array(z.record(z.string(), z.array(z.string()))).default([]),
});

const generatedTestCaseSchema = z.object({
  name: z.string().min(1).max(200),
  category: z.enum(["positive", "negative", "edge", "security"]),
  description: z.string(),
  test_data: z.object({
    path_params: z.record(z.string(), z.unknown()).default({}),
    query_params: z
      .record(z.string(), z.union([z.string(), z.number(), z.boolean()]))
      .default({}),
    headers: z.record(z.string(), z.string()).default({}),
    body: z.unknown().optional(),
  }),
  expected_status_codes: z
    .array(z.number().int().min(100).max(599))
    .min(1)
    .max(20),
  expected_behavior: z.string(),
  priority: z.enum(["low", "medium", "high", "critical"]),
});

export const openAPITestExecutionSchema = z.object({
  serverUrl: z.string().url(),
  operation: openAPIOperationSchema,
  testCases: z.array(generatedTestCaseSchema).min(1).max(20),
});

export type OpenAPITestExecutionInput = z.infer<
  typeof openAPITestExecutionSchema
>;
