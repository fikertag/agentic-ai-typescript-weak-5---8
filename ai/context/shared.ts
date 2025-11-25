import z from "zod";

export const MessagesStateSchema = z.object({
  userInput: z.string().optional(),
  agent: z
    .enum(["setup", "catalog", "operations", "insights", "exit"])
    .default("setup"),
  result: z.string().optional(),
  agentContext: z.record(z.string(), z.any()).optional(),
  needsReview: z.boolean().optional(),
  reviewResult: z.string().optional(),
});

export type MessagesState = z.infer<typeof MessagesStateSchema>;
