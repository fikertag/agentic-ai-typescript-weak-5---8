import z from "zod";
import { BaseMessage } from "@langchain/core/messages";

export const MessagesStateSchema = z.object({
  userInput: z.string().optional(),
  agent: z
    .enum(["setup", "catalog", "operations", "insights", "exit", "none"])
    .default("none"),
  result: z.string().optional(),
  agentContext: z.record(z.string(), z.any()).default({}),
  needsReview: z.boolean().default(false),
  reviewResult: z.string().optional(),
  missingFields: z.array(z.string()).default([]),
  requiresHuman: z.boolean().default(false),
  messages: z.array(z.custom<BaseMessage>()),
});

export type MessagesState = z.infer<typeof MessagesStateSchema>;
