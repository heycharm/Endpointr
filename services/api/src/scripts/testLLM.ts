import "dotenv/config";

import { createChatCompletion } from "../../../ai/llm.services.js";

async function testLLM() {
  try {
    console.log("Testing Endpointr -> LiteLLM...");

    const result = await createChatCompletion([
      {
        role: "system",
        content: "You are an API testing assistant.",
      },
      {
        role: "user",
        content: "Explain HTTP 500 errors in two sentences.",
      },
    ]);

    console.log("Connection successful!");
    console.log("Model:", result.model);
    console.log("Response:", result.content);
    console.log("Usage:", result.usage);
  } catch (error) {
    console.error(
      "Connection failed:",
      error instanceof Error ? error.message : error,
    );

    process.exitCode = 1;
  }
}

testLLM();
