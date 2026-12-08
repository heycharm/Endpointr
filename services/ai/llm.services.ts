import axios from "axios";
import { llmConfig } from "../api/src/scripts/testLLM.js";

export type LLMMessageRole = "system" | "user" | "assistant";

export interface LLMMessage {
  role: LLMMessageRole;
  content: string;
}

export interface LLMRequestOptions {
  temperature?: number;
  maxTokens?: number;
  model?: string;
}

interface LiteLLMResponse {
  id: string;
  model: string;
  choices: Array<{
    message: {
      role: string;
      content: string | null;
    };
    finish_reason: string | null;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface LLMCompletionResult {
  content: string;
  model: string;
  usage?: LiteLLMResponse["usage"];
}

export async function createChatCompletion(
  messages: LLMMessage[],
  options: LLMRequestOptions = {},
): Promise<LLMCompletionResult> {
  if (!llmConfig.isConfigured) {
    throw new Error("LiteLLM is not configured. Check your API key.");
  }

  if (!messages.length) {
    throw new Error("At least one message is required.");
  }

  try {
    const response = await axios.post<LiteLLMResponse>(
      `${llmConfig.baseUrl}/chat/completions`,
      {
        model: options.model || llmConfig.model,
        messages,
        temperature: options.temperature ?? 0.3,
        max_tokens: options.maxTokens ?? 2000,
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
      throw new Error("LiteLLM returned an empty response.");
    }

    return {
      content,
      model: response.data.model,
      usage: response.data.usage,
    };
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("LiteLLM")) {
      throw error;
    }

    if (axios.isAxiosError(error)) {
      const status = error.response?.status;

      if (status) {
        throw new Error(`LiteLLM request failed with HTTP ${status}.`);
      }

      if (error.code === "ECONNABORTED") {
        throw new Error("LiteLLM request timed out.");
      }

      throw new Error(
        "Unable to connect to LiteLLM. Check whether the gateway is running.",
      );
    }

    throw new Error("An unexpected error occurred during AI completion.");
  }
}
