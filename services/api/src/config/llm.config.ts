
import { z } from "zod";

const llmEnvSchema = z.object({
  LITELLM_BASE_URL: z
    .url()
    .default("http://localhost:4000/v1"),

  LITELLM_MASTER_KEY: z.string().optional(),
  LITELLM_API_KEY: z.string().optional(),

  LITELLM_MODEL: z.string().default("endpointr-fast"),

  LITELLM_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .positive()
    .default(30000),
});

const env = llmEnvSchema.parse(process.env);

const apiKey =
  env.LITELLM_MASTER_KEY?.trim() ||
  env.LITELLM_API_KEY?.trim() ||
  "";

export const llmConfig = {
  baseUrl: env.LITELLM_BASE_URL.replace(/\/+$/, ""),
  apiKey,
  model: env.LITELLM_MODEL,
  timeoutMs: env.LITELLM_TIMEOUT_MS,
  isConfigured: Boolean(apiKey),
};
