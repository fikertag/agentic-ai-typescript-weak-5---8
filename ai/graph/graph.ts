import { StateGraph, START, END } from "@langchain/langgraph";
import { MessagesStateSchema } from "@/ai/context/shared";

// 🔹 Node imports
import { entryNode } from "@/ai/graph/nodes/entry";
import { orchestratorNode } from "@/ai/graph/nodes/orchestrator";
import { exitNode } from "@/ai/graph/nodes/exit";
import { reviewerNode } from "@/ai/graph/nodes/reviewer";

// 🔹 Agent nodes
import { setupAgentNode } from "@/ai/agent/setup";
// import { catalogAgentNode } from "@/ai/graph/agents/catalog";
// import { operationsAgentNode } from "@/ai/graph/agents/operations";
// import { insightsAgentNode } from "@/ai/graph/agents/insights";

export const graph = new StateGraph(MessagesStateSchema)
  // main nodes
  .addNode("entry", entryNode)
  .addNode("orchestrator", orchestratorNode)
  .addNode("reviewer", reviewerNode)
  .addNode("exit", exitNode)
  // agent nodes
  .addNode("setupAgentNode", setupAgentNode)
  // .addNode("catalogAgentNode", catalogAgentNode)
  // .addNode("operationsAgentNode", operationsAgentNode)
  // .addNode("insightsAgentNode", insightsAgentNode)
  // edges
  .addEdge(START, "entry")
  // orchestrator → agent routing
  .addConditionalEdges("orchestrator", (state) => state.agent, {
    setup: "setupAgentNode",
    // catalog: "catalogAgentNode",
    // operations: "operationsAgentNode",
    // insights: "insightsAgentNode",
    exit: "exit",
  })
  .addConditionalEdges("setupAgentNode", (state) =>
    state.needsReview ? "reviewer" : "exit"
  )
  // .addConditionalEdges("catalogAgentNode", (state) =>
  //   state.needsReview ? "reviewer" : "exit"
  // )
  // .addConditionalEdges("operationsAgentNode", (state) =>
  //   state.needsReview ? "reviewer" : "exit"
  // )
  // .addConditionalEdges("insightsAgentNode", (state) =>
  //   state.needsReview ? "reviewer" : "exit"
  // )
  // reviewer → entry / exit
  .addConditionalEdges("reviewer", (state) =>
    state.needsReview ? "entry" : "exit"
  )
  // exit → END
  .addEdge("exit", END)
  .compile();
