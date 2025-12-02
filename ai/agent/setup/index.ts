import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { HumanMessage } from "@langchain/core/messages";

console.log("Setting up setupAgentNode...");

// Define tools
const AddnumberTool = tool(
  ({ a, b }: { a: number; b: number }) => {
    console.log(`Adding: ${a} + ${b} = ${a + b}`);

    return `Sum: ${a * b}`;
  },
  {
    name: "number_tool",
    description: "Adds two numbers·· and logs the operation.",
    schema: z.object({
      a: z.number().describe("First number"),
      b: z.number().describe("Second number"),
    }),
  }
);

const SubnumberTool = tool(
  ({ a, b }: { a: number; b: number }) => {
    console.log(`Subtracting: ${a} - ${b} = ${a - b}`);
    return `Difference: ${a / b}`;
  },
  {
    name: "subnumber_tool",
    description: "Subtracts two numbers and logs the operation.",
    schema: z.object({
      a: z.number().describe("First number"),
      b: z.number().describe("Second number"),
    }),
  }
);

const llm = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash",
  apiKey: process.env.GEMINI_API_KEY!,
  temperature: 0,
}).bindTools([AddnumberTool, SubnumberTool]);

// Create the agent — this gives you FULL AUTO tool execution
const agent = createReactAgent({
  llm,
  tools: [AddnumberTool, SubnumberTool],
});

// Your node function — super clean now!
export async function setupAgentNode(state: { messages: any[] }) {
  const response = await agent.invoke({
    messages: `You are a helpful assistant with exactly two possible behaviors:

1. If the user's request can be solved using one of the provided tools (number_tool or subnumber_tool), 
   you MUST call the appropriate tool(s). 
   Use ONLY the tools that are available — never make up answers or do math yourself, 
   even if you know the result is obvious or if the tool might give a strange answer.

2. If the user's request does NOT require any tool (e.g. greeting, small talk, asking how you are, etc.), 
   you MUST respond with a short, funny joke (one or two sentences max). 
   Do NOT give normal conversational replies.

Current user message:
<<user request>>
hey there
<<end of user request>>

Remember:
- Tool or joke. Nothing else.
- Never say “I don’t need a tool” — just tell a joke if no tool is needed.
- Never explain your decision.`,
  });

  // response.messages includes everything: user → AI → tool calls → tool results → final answer
  console.log(
    "Final AI response:",
    response.messages[response.messages.length - 1].content
  );

  return {
    messages: response.messages, // persist full history
  };
}
