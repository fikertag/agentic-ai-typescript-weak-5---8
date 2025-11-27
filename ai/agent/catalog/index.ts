import { MessagesState } from "@/ai/context/shared";

export async function catalogAgentNode(state: MessagesState) {
  console.log("Hello world from Catalog Agent!");
  return state;
}
