// app/api/graph/route.ts
import { NextRequest } from "next/server";
import { graph } from "@/ai/graph/graph";
import { HumanMessage } from "@langchain/core/messages";
import type { RunnableConfig } from "@langchain/core/runnables";

// Type for HITL resume payload (LangGraph Command format)
type Decision =
  | { type: "approve" }
  | { type: "reject"; message?: string }
  | { type: "edit"; editedAction: { name: string; args: any } };

type HITLResumeInput = {
  decisions: Decision[];
};

interface RequestBody {
  userInput?: string;
  thread_id: string;
  interruptResponse?: HITLResumeInput | string; // flexible input
}

export const POST = async (req: NextRequest) => {
  try {
    const body: RequestBody = await req.json();
    const { userInput, thread_id, interruptResponse } = body;

    if (!thread_id) {
      return Response.json(
        { success: false, error: "thread_id is required" },
        { status: 400 }
      );
    }

    const config: RunnableConfig = { configurable: { thread_id } };

    // Case 1: Resuming from human interrupt (HITL)
    if (interruptResponse) {
      const parsed =
        typeof interruptResponse === "string"
          ? JSON.parse(interruptResponse)
          : interruptResponse;

      const result = await graph.invoke(parsed, config);

      return Response.json({
        success: true,
        result: result.result ?? result,
        thread_id,
        resumed: true,
      });
    }

    // Case 2: New user message
    if (!userInput || typeof userInput !== "string") {
      return Response.json(
        { success: false, error: "userInput is required for new messages" },
        { status: 400 }
      );
    }

    const result = await graph.invoke(
      {
        messages: [new HumanMessage(userInput)],
        userInput,
        agent: "none",
        agentContext: {},
        needsReview: false,
        missingFields: [],
        requiresHuman: false,
      },
      config
    );

    return Response.json({
      success: true,
      result: result.result ?? result,
      thread_id,
      resumed: false,
    });
  } catch (error: any) {
    console.error("Graph invoke error:", error);
    return Response.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
};
