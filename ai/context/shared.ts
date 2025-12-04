import z from "zod";
import { BaseMessage } from "@langchain/core/messages";
import { MessagesZodMeta } from "@langchain/langgraph";
import { registry } from "@langchain/langgraph/zod";
import type { HITLResponse } from "langchain";

export const MessagesStateSchema = z.object({
  userInput: z.string().optional(),
  thread_id: z.string().optional(),
  agent: z
    .enum(["setup", "catalog", "operations", "insights", "exit", "none"])
    .default("none"),
  result: z.string().optional(),
  agentContext: z.record(z.string(), z.any()).default({}),
  needsReview: z.boolean().default(false),
  missingFields: z.array(z.string()).default([]),
  messages: z
    .array(z.custom<BaseMessage>())
    .register(registry, MessagesZodMeta),
  reviewResult: z
    .object({
      decisions: z.array(
        z.discriminatedUnion("type", [
          z.object({ type: z.literal("approve") }),
          z.object({
            type: z.literal("reject"),
            message: z.string().optional(),
          }),
          z.object({
            type: z.literal("edit"),
            editedAction: z.object({
              name: z.string(),
              args: z.record(z.string(), z.any()),
            }),
          }),
        ])
      ),
    })
    .optional(),
  requiresHuman: z.boolean().default(false),
  pendingActions: z
    .array(
      z.object({
        name: z.string(),
        args: z.record(z.string(), z.any()),
        description: z.string().optional(),
      })
    )
    .default([]),
  interruptResponse: z.custom<HITLResponse>((val) => {
    return (
      typeof val === "object" &&
      val !== null &&
      "decisions" in val &&
      Array.isArray(val.decisions)
    );
  }),
});

export type MessagesState = z.infer<typeof MessagesStateSchema>;
