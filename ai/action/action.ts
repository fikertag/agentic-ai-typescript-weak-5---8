"use server";

import { graph } from "@/ai/graph/graph";
import { HumanMessage } from "@langchain/core/messages";

export async function invokeGraph(userInput: string) {
  try {
    const config = { configurable: { thread_id: "conversation_1" } };

    const currentState = await graph.getState(config);
    const previousMessages = currentState?.values?.messages || [];

    const allMessages = [...previousMessages, new HumanMessage(userInput)];

    const result = await graph.invoke(
      {
        messages: allMessages,
        userInput,
        agent: "none",
        agentContext: {},
        needsReview: false,
        missingFields: [],
        requiresHuman: false,
      },
      config
    );
    return { success: true, result: result.result };
  } catch (error) {
    console.error("Error invoking graph:", error);
    return { success: false, error: "Failed to invoke AI graph" };
  }
}
