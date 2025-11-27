import { MessagesState } from "@/ai/context/shared";

export async function insightsAgentNode(state: MessagesState) {
  console.log("Hello world from Insights Agent!");
  return state;
}
