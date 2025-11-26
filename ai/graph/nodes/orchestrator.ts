import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { MessagesState } from "@/ai/context/shared";
import { z } from "zod";

const llm = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash",
  apiKey: process.env.GEMINI_API_KEY!,
  temperature: 0.7,
});

const outputSchema = z.object({
  agent: z.enum(["setup", "catalog", "operations", "insights", "exit"]),
});

export async function orchestratorNode(state: MessagesState) {
  console.log("Orchestrator node invoked with state:", state);
  const input = state.userInput?.toLowerCase() || "";

  const prompt = `
      The user said: "${input}"

      Choose the best agent to handle this request. Here are the agents:

      - setup: create or customize shops, manage payment setup.
      - catalog: add, edit, or remove products and categories.
      - operations: manage inventory, orders, customers, and feedback.
      - insights: answer questions, provide marketing suggestions, generate analytics and reports.
      - exit: end the session or no agent required.

      Respond ONLY with the agent name.
`;
  const llmRes = await llm.withStructuredOutput(outputSchema).invoke(prompt);
  const agentChoice = llmRes.agent || "setup";
  console.log("Orchestrator selected agent:", agentChoice);

  return {
    ...state,
    agent: agentChoice,
    agentContext: { reason: "LLM classification" },
  };
}
