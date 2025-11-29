import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { MessagesState } from "@/ai/context/shared";
import { z } from "zod";

// LLM instance
const llm = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash",
  apiKey: process.env.GEMINI_API_KEY!,
  temperature: 0.7,
});

// Structured output for the agent
const outputSchema = z.object({
  tool: z.enum(["createShop", "customizeShop", "setupPayment", "none"]),
  params: z.record(z.string(), z.any()).optional(),
  message: z.string(),
});

export async function setupAgentNode(state: MessagesState) {
  const userInput = state.userInput || "";

  // 1️⃣ Ask LLM to plan the tool call and generate response
  const prompt = `
You are a Setup Agent for an e-commerce platform. 
The user said: "${userInput}"

Decide the tool to call (createShop, customizeShop, setupPayment) or none if no action is required. 
Generate the tool parameters if needed.
Also, provide a friendly message for the user.

Respond in structured JSON with keys: tool, params, message.
`;

  const llmRes = await llm.withStructuredOutput(outputSchema).invoke(prompt);
  const { tool, params, message } = llmRes;

  // 2️⃣ Execute tool if required
  let toolResult: any = null;
  if (tool === "createShop") {
    toolResult = await fakeCreateShop(params?.name);
  } else if (tool === "customizeShop") {
    toolResult = await fakeCustomizeShop(params);
  } else if (tool === "setupPayment") {
    toolResult = await fakeSetupPayment(params);
  }

  // 3️⃣ Combine tool result and message
  const finalMessage = toolResult
    ? `${message} Result: ${toolResult}`
    : message;

  return {
    ...state,
    result: finalMessage,
    agentContext: { tool, params, toolResult },
  };
}

// 🔹 Fake tool implementations
async function fakeCreateShop(name?: string) {
  return `Shop "${name}" created successfully!`;
}
async function fakeCustomizeShop(params: any) {
  return `Shop customized with settings: ${JSON.stringify(params)}`;
}
async function fakeSetupPayment(params: any) {
  return `Payment method configured: ${JSON.stringify(params)}`;
}
