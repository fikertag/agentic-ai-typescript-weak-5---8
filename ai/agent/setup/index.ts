import { MessagesState } from "@/ai/context/shared";

export async function setupAgentNode(state: MessagesState) {
  console.log("Hello world from Setup Agent!");
  return state;
}
