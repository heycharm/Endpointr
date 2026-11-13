import { z } from "zod";

const httpMethods = [
  "GET",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
  "HEAD",
  "OPTIONS",
] as const;

export const testExecutionSchema = z.object({
  name: z.string().min(1).max(200),

  method: z.enum(httpMethods),

  url: z.string().url(),

  headers: z.record(z.string(), z.string()).default({}),

  queryParams: z
    .record(z.string(), z.union([z.string(), z.number(), z.boolean()]))
    .default({}),

  body: z.unknown().optional(),

  expectedStatusCodes: z
    .array(z.number().int().min(100).max(599))
    .min(1)
    .max(20),

  timeoutMs: z.number().int().min(1000).max(30000).default(10000),
});

export type TestExecutionInput = z.infer<typeof testExecutionSchema>;
