import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { createAgent, tool, humanInTheLoopMiddleware } from "langchain";
import { z } from "zod";
import { MemorySaver, Command } from "@langchain/langgraph";
import { MessagesState } from "@/ai/context/shared";
import { AIMessage } from "@langchain/core/messages";
const checkpointer = new MemorySaver();

const USERS = {
  sarahchen: {
    name: "Sarah Chen",
    email: "sarah.chen@acme.com",
    type: "customer",
  },
  mrodriguez: {
    name: "Michael Rodriguez",
    email: "m.rodriguez@techcorp.io",
    type: "customer",
  },
  emilyj: {
    name: "Emily Johnson",
    email: "emily.j@partners.com",
    type: "premium_customer",
  },
};
const getUserEmail = tool(
  async (input) => {
    return USERS[input.username as keyof typeof USERS];
  },
  {
    name: "get_user_email",
    description: "Get the email address of a user",
    schema: z.object({
      username: z.string(),
    }),
  }
);

const sendEmailTool = tool(
  async (input) => {
    // In a real implementation, this would send the email
    // For now, we just return a success message
    console.log("Sending email:", input);
    return {
      success: true,
      message: `Email sent successfully to ${input.recipient}`,
      email: input,
    };
  },
  {
    name: "send_email",
    description:
      "Send an email to someone. This requires human approval before executing.",
    schema: z.object({
      recipient: z.string(),
      subject: z.string(),
      body: z.string(),
    }),
  }
);

export async function setupAgentNode(state: MessagesState) {
  const model = new ChatGoogleGenerativeAI({
    model: "gemini-2.5-flash",
    apiKey: process.env.GEMINI_API_KEY!,
    temperature: 0,
  });

  const agent = createAgent({
    model,
    tools: [getUserEmail, sendEmailTool],
    middleware: [
      humanInTheLoopMiddleware({
        interruptOn: {
          send_email: true,
        },
      }),
    ],
    checkpointer: checkpointer,
  });

  const config = { configurable: { thread_id: "convo_1" } };
  const initialState = state.interruptResponse
    ? new Command({
        resume: {
          decisions: state.interruptResponse.decisions,
        },
      })
    : {
        messages: [state.userInput || ""],
      };

  const stream = await agent.stream(initialState, {
    encoding: "text/event-stream",
    ...config,
    streamMode: ["values", "updates", "messages"],
    recursionLimit: 10,
  });

  const decoder = new TextDecoder();
  let accumulatedMessages = state.messages; // Start with existing messages

  for await (const chunk of stream) {
    const text = decoder.decode(chunk);
    console.log("Decoded chunk:", text);
    const lines = text.split("\n");

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.startsWith("event: values")) {
        // Find the data line for this event
        const dataLine = lines[i + 1];
        if (dataLine && dataLine.startsWith("data: ")) {
          try {
            const data = JSON.parse(dataLine.slice(6));
            console.log("Parsed values data:", data);
            if (data.messages) {
              accumulatedMessages = data.messages; // Replace with latest full state
            }
          } catch (e) {
            console.error("Error parsing values data:", e);
          }
        }
      }
    }
  }

  console.log("Final accumulated messages:", accumulatedMessages);

  return {
    messages: accumulatedMessages, // Use the latest state
  };

  // const result = await agent.invoke(initialState, config);
  // const aiResponse: string = result.messages[result.messages.length - 1].text;
  // const aiResponseMessage = new AIMessage(aiResponse);
  // state.result = aiResponse;

  // console.log("setupAgentNode result:", state.interruptResponse);
  // return {
  //   messages: [...state.messages, aiResponseMessage],
  // };
}
