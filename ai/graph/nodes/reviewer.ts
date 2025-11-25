import z from "zod/v4";
import { MessagesStateSchema } from "@/ai/context/shared";

export async function reviewerNode(state: z.infer<typeof MessagesStateSchema>) {
  console.log("Current State:", state);
}
