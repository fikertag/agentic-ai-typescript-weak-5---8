import z from "zod/v4";
import { MessagesStateSchema } from "@/ai/context/shared";

export async function orchestratorNode(
  state: z.infer<typeof MessagesStateSchema>
) {
  console.log("Current State:", state);
}
