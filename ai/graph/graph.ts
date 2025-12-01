import { StateGraph, START, END, MemorySaver } from "@langchain/langgraph";
import { MessagesStateSchema } from "@/ai/context/shared";

// 🔹 Node imports
import { entryNode } from "@/ai/graph/nodes/entry";
import { orchestratorNode } from "@/ai/graph/nodes/orchestrator";
import { exitNode } from "@/ai/graph/nodes/exit";
import { reviewerNode } from "@/ai/graph/nodes/reviewer";

// 🔹 Agent nodes
import { setupAgentNode } from "@/ai/agent/setup";
import { rgaAgentNode } from "@/ai/agent/rga";
import { catalogAgentNode } from "@/ai/agent/catalog";
import { operationsAgentNode } from "@/ai/agent/operation";
import { insightsAgentNode } from "@/ai/agent/insight";
console.log("Building state graph...");
export const builder = new StateGraph(MessagesStateSchema)

  // main nodes
  .addNode("entryNode", entryNode)
  .addNode("orchestratorAgentNode", orchestratorNode)
  .addNode("rgaAgentNode", rgaAgentNode)
  .addNode("reviewerAgentNode", reviewerNode)
  .addNode("exitNode", exitNode)
  // agent nodes
  .addNode("setupAgentNode", setupAgentNode)
  .addNode("catalogAgentNode", catalogAgentNode)
  .addNode("operationsAgentNode", operationsAgentNode)
  .addNode("insightsAgentNode", insightsAgentNode)
  // edges
  .addEdge(START, "entryNode")
  .addConditionalEdges("entryNode", (state) => state.agent, {
    setup: "setupAgentNode",
    catalog: "catalogAgentNode",
    operations: "operationsAgentNode",
    insights: "insightsAgentNode",
    rga: "rgaAgentNode",
    exit: "exitNode",
    orchestrator: "orchestratorAgentNode",
  })
  .addConditionalEdges("orchestratorAgentNode", (state) => state.agent, {
    setup: "setupAgentNode",
    catalog: "catalogAgentNode",
    operations: "operationsAgentNode",
    insights: "insightsAgentNode",
    rga: "rgaAgentNode",
    exit: "exitNode",
  })
  .addConditionalEdges("setupAgentNode", (state) =>
    state.needsReview ? "reviewerAgentNode" : "exitNode"
  )
  .addConditionalEdges("catalogAgentNode", (state) =>
    state.needsReview ? "reviewerAgentNode" : "exitNode"
  )
  .addConditionalEdges("operationsAgentNode", (state) =>
    state.needsReview ? "reviewerAgentNode" : "exitNode"
  )
  .addConditionalEdges("insightsAgentNode", (state) =>
    state.needsReview ? "reviewerAgentNode" : "exitNode"
  )
  .addConditionalEdges("reviewerAgentNode", (state) =>
    state.needsReview ? "entryNode" : "exitNode"
  )
  .addEdge("rgaAgentNode", "exitNode")
  .addEdge("exitNode", END);
const checkpointer = new MemorySaver();

export const graph = builder.compile({ checkpointer });
