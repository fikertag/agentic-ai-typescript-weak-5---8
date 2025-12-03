import { NextRequest } from "next/server";
import { graph } from "@/ai/graph/graph";
import { HumanMessage } from "@langchain/core/messages";
import { Command } from "@langchain/langgraph"; // Add this import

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
    // For resume, invoke to get the final state
    const result = await graph.invoke(initialState as any, config);
    const data = { messages: result.messages };
    return new Response(`data: ${JSON.stringify(data)}\n\n`, {
      headers: { "Content-Type": "text/event-stream" },
    });
  } else {
    // For initial, stream with updates
    const stream = await graph.stream(initialState as any, config);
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
