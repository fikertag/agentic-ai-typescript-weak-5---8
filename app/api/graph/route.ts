import { NextRequest } from "next/server";
import { graph } from "@/ai/graph/graph";
import { HumanMessage } from "@langchain/core/messages";
import { Command } from "@langchain/langgraph";
import { BaseMessage } from "@langchain/core/messages";

export const POST = async (req: NextRequest) => {
  const { userInput, thread_id, interruptResponse } = await req.json();
  if (!thread_id) {
    return new Response("thread_id required", { status: 400 });
  }

  const config = { configurable: { thread_id: thread_id } };

  const initialState = interruptResponse
    ? new Command({ resume: interruptResponse })
    : {
        messages: [new HumanMessage(userInput)],
        userInput,
        agent: "none",
        agentContext: {},
        needsReview: false,
        missingFields: [],
        requiresHuman: false,
        thread_id: thread_id,
      };

  if (interruptResponse) {
    console.log("Resuming from interrupt with response:", interruptResponse);
    // For resume, invoke to get the final state
    const result = await graph.invoke(initialState as any, config);

    const data = {
      messages: result.messages.filter((msg: any) => {
        const msgType = msg.constructor.name;
        if (msgType === "HumanMessage") return true;
        if (
          msgType === "AIMessage" &&
          !msg.to &&
          typeof msg.content === "string"
        )
          return true;
        return false;
      }),
    };
    console.log("Filtered messages:", data.messages);
    return new Response(`data: ${JSON.stringify(data)}\n\n`, {
      headers: { "Content-Type": "text/event-stream" },
    });
  } else {
    console.log("Starting new interaction with input:", userInput);
    const stream = await graph.stream(
      {
        messages: [new HumanMessage(userInput)],
        userInput,
        agent: "none",
        agentContext: {},
        needsReview: false,
        missingFields: [],
        requiresHuman: false,
        thread_id: thread_id,
      },
      {
        ...config,
        streamMode: "values",
      }
    );

    return streamResponse(stream);
  }
};

// ... existing transform and streamResponse functions ...
// Convert LangGraph stream → SSE with interrupt support
async function* transform(stream: any) {
  for await (const chunk of stream) {
    // Detect interrupt
    if (chunk.__interrupt__?.[0]?.value?.actionRequests) {
      yield `event: interrupt\ndata: ${JSON.stringify(
        chunk.__interrupt__[0].value
      )}\n\n`;
      return; // stop streaming — wait for human
    }

    // Normal update
    yield `event: update\ndata: ${JSON.stringify(chunk)}\n\n`;
  }
  yield `event: end\ndata: {}\n\n`;
}

function streamResponse(stream: any) {
  return new Response(
    new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        for await (const event of transform(stream)) {
          controller.enqueue(encoder.encode(event));
        }
        controller.close();
      },
    }),
    {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    }
  );
}
