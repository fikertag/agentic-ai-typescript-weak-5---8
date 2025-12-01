import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { MessagesState } from "@/ai/context/shared";
import { buildPromptFromConfig } from "@/lib/promptBuilder";
import { orchestratorPrompt } from "@/lib/promots";
import { z } from "zod";

const llm = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash",
  apiKey: process.env.GEMINI_API_KEY!,
  temperature: 0.7,
});

const outputSchema = z.object({
  agent: z.enum(["setup", "catalog", "operations", "insights", "exit", "rga"]),
});

export async function orchestratorNode(state: MessagesState) {
  const input =
    state.messages
      ?.map((m) => m.text)
      .join(" ")
      .toLowerCase() || "";
  const prompt = buildPromptFromConfig(orchestratorPrompt, input);
  const llmRes = await llm.withStructuredOutput(outputSchema).invoke(prompt);
  const agentChoice = llmRes.agent;

  return {
    ...state,
    agent: agentChoice,
    agentContext: { reason: "LLM classification" },
  };
}
