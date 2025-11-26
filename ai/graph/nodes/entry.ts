import { MessagesState } from "@/ai/context/shared";

export async function entryNode(state: MessagesState) {
  const input = (state.userInput ?? "").toLowerCase().trim();

  const fastTrackTriggers = ["hi", "hello", "hey", "help"];
  if (fastTrackTriggers.includes(input)) {
    return {
      ...state,
      agent: "exit",
      result: "Hello! How can I help you today?",
    };
  }

  // Keyword / regex routing
  const setupKeywords = /(setup|create|payment|integration)/i;
  const catalogKeywords = /(product|category|catalog)/i;
  const operationsKeywords = /(order|inventory|customer|feedback)/i;
  const insightsKeywords = /(report|analytics|question|marketing)/i;

  if (setupKeywords.test(input)) {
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
