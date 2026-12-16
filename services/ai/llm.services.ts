import axios from "axios";
// import { llmConfig } from "../../config/llm.config.ts";
import { llmConfig } from "../api/src/config/llm.config";

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LLMCompletionResult {
  content: string;
  model: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export async function createChatCompletion(
  messages: LLMMessage[],
): Promise<LLMCompletionResult> {
  if (!llmConfig.isConfigured) {
    throw new Error("LiteLLM API key is missing.");
  }

  if (!messages.length) {
    throw new Error("At least one message is required.");
  }

  try {
    const response = await axios.post(
      `${llmConfig.baseUrl}/chat/completions`,
      {
        model: llmConfig.model,
        messages,
        temperature: 0.3,
        max_tokens: 1000,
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

    if (typeof content !== "string" || !content.trim()) {
      throw new Error("LiteLLM returned an empty response.");
    }

    return {
      content,
      model: response.data.model,
      usage: response.data.usage,
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error(
        "LiteLLM error response:",
        JSON.stringify(error.response?.data, null, 2),
      );

      if (error.response) {
        throw new Error(
          `LiteLLM returned HTTP ${error.response.status}. Check the terminal for details.`,
        );
      }

      if (error.code === "ECONNABORTED") {
        throw new Error("LiteLLM request timed out.");
      }

      throw new Error("Cannot connect to LiteLLM. Check the gateway and port.");
    }

    throw error;
  }
}
