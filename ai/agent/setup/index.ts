import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { createAgent, tool, humanInTheLoopMiddleware } from "langchain";
import { z } from "zod";
import { MessagesState } from "@/ai/context/shared";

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
  });

  const result = await agent.invoke(state);

  return result;
}
