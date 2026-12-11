import { llmConfig } from "../config/llm.config.js";
import { createChatCompletion } from "../services/ai/llm.service.js";

async function testLLM() {
  try {
    console.log("Testing Endpointr -> LiteLLM...");
    console.log("Configured model:", llmConfig.model);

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

    console.log("\nConnection successful!");
    console.log("Model:", result.model);
    console.log("Response:", result.content);
    console.log("Usage:", result.usage);
  } catch (error) {
    console.error(
      "\nConnection failed:",
      error instanceof Error ? error.message : error,
    );

    process.exitCode = 1;
  }
}

testLLM();
