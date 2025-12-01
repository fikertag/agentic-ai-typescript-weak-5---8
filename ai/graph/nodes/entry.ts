import { MessagesState } from "@/ai/context/shared";

export async function entryNode(state: MessagesState) {
  const input = (state.userInput ?? "").toLowerCase().trim();

  const fastTrackTriggers = ["hi", "hello", "hey", "help"];
  if (fastTrackTriggers.includes(input)) {
    console.log("Fast-tracking to exit node.", input);
    return {
      ...state,
      agent: "exit",
      result: "Hello! How can I help you today?",
    };
  }

  const setupKeywords = /(create my store key|customize my store key)/i;

  const catalogKeywords = /(add a product key|edit my product key)/i;

  const operationsKeywords = /(manage my orders key|update my inventory key)/i;

  const insightsKeywords = /(show my analytics key|give me insights key)/i;

  const rgaKeywords = /(ethify help key|ethify question key)/i;

  if (setupKeywords.test(input)) {
    console.log("Routing to setup agent.");
    return { ...state, agent: "setup" };
  }
  if (catalogKeywords.test(input)) {
    return { ...state, agent: "catalog" };
  }
  if (operationsKeywords.test(input)) {
    return { ...state, agent: "operations" };
  }
  if (insightsKeywords.test(input)) {
    return { ...state, agent: "insights" };
  }
  return {
    ...state,
    agent: "orchestrator",
  };
}
