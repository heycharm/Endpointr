import axios, { type AxiosError } from "axios";

import { llmConfig } from "../../config/llm.config.js";

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type LLMRequestOptions = {
  temperature?: number;
  maxTokens?: number;
  model?: string;
};

type ChatCompletionResponse = {
  id?: string;
  model?: string;
  choices?: Array<{ message?: { content?: string | null } }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
};

export type ChatCompletionResult = {
  id?: string;
  model: string;
  content: string;
  usage?: ChatCompletionResponse["usage"];
};

function redactSecrets(value: unknown): unknown {
  if (typeof value === "string") {
    return value
      .replaceAll(llmConfig.apiKey, "[REDACTED]")
      .replace(/Bearer\s+[^\s,}]+/gi, "Bearer [REDACTED]");
  }

  if (Array.isArray(value)) return value.map(redactSecrets);

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) =>
        /authorization|api[-_]?key|master[-_]?key|token|secret/i.test(key)
          ? [key, "[REDACTED]"]
          : [key, redactSecrets(entry)],
      ),
    );
  }

  return value;
}

function logLiteLLMError(error: unknown): void {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError;

    console.error("LiteLLM request failed", {
      status: axiosError.response?.status,
      statusText: axiosError.response?.statusText,
      response: redactSecrets(axiosError.response?.data),
    });

    return;
  }

  console.error("LiteLLM request failed", {
    error: error instanceof Error ? error.message : redactSecrets(error),
  });
}

export async function createChatCompletion(
  messages: ChatMessage[],
  options: LLMRequestOptions = {},
): Promise<ChatCompletionResult> {
  if (!llmConfig.isConfigured) {
    throw new Error(
      "LiteLLM is not configured: set LITELLM_MASTER_KEY or LITELLM_API_KEY.",
    );
  }

  try {
    const response = await axios.post<ChatCompletionResponse>(
      `${llmConfig.baseUrl}/chat/completions`,
      {
        model: options.model || llmConfig.model,
        messages,
        temperature: options.temperature ?? 0.3,
        max_tokens: options.maxTokens ?? 1000,
      },
      {
        timeout: llmConfig.timeoutMs,
        headers: {
          Authorization: `Bearer ${llmConfig.apiKey}`,
          "Content-Type": "application/json",
        },
      },
    );

    const content = response.data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("LiteLLM returned no assistant message content.");
    }

    return {
      id: response.data.id,
      model: response.data.model ?? llmConfig.model,
      content,
      usage: response.data.usage,
    };
  } catch (error) {
    logLiteLLMError(error);

    if (axios.isAxiosError(error)) {
      if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
        throw new Error(
          `LiteLLM request timed out after ${llmConfig.timeoutMs} ms.`,
        );
      }

      if (!error.response) {
        throw new Error(
          `Unable to connect to LiteLLM at ${llmConfig.baseUrl}: ${error.message}`,
        );
      }

      throw new Error(
        `LiteLLM returned HTTP ${error.response.status}: ${JSON.stringify(
          redactSecrets(error.response.data),
        )}`,
      );
    }

    throw error;
  }
}
