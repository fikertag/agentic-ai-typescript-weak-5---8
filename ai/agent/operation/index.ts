import { MessagesState } from "@/ai/context/shared";

export async function operationsAgentNode(state: MessagesState) {
  console.log("Hello world from Operations Agent!");
  return state;
}
