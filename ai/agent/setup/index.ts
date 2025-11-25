import z from "zod";
import { MessagesStateSchema } from "@/ai/context/shared";

export async function setupAgentNode(
  state: z.infer<typeof MessagesStateSchema>
) {
  console.log("Hello world from Setup Agent!");
  return state; // return state so the graph continues
}
