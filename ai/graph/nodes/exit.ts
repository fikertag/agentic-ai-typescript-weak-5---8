import { MessagesState } from "@/ai/context/shared";

export async function exitNode(state: MessagesState) {
  // Optional: Set a final message if none exists
  const finalResult = state.result || "Thank you! The session has ended.";

  return {
    ...state,
    result: finalResult,
    agent: "exit", // just to explicitly mark it
  };
}
