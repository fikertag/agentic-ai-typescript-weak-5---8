import { MessagesState } from "@/ai/context/shared";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { embedTextGemini } from "@/lib/embed";
import RagChunks from "@/model/ragChunks";
import dbConnect from "@/lib/mongoose";
import { buildPromptFromConfig } from "@/lib/promptBuilder";
import { rga_ethify_cfg } from "@/lib/promots";
import { AIMessage } from "@langchain/core/messages";

const model = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash",
  apiKey: process.env.GEMINI_API_KEY!,
  temperature: 0.7,
});

export async function rgaAgentNode(state: MessagesState) {
  const userInput = state.messages.map((m) => m.text).join(" ");
  if (!userInput) {
    state.result = "No user input provided to RGA agent.";
    return state;
  }

  try {
    await dbConnect();
  } catch (e) {
    console.warn("rgaAgentNode: could not connect to DB", (e as Error).message);
    state.result = "Unable to connect to the knowledge store.";
    return state;
  }

  // Embed the user query
  let vector: number[] | null = null;
  try {
    const embeddingResp = await embedTextGemini({ contents: [userInput] });
    vector = (embeddingResp?.[0] as any)?.values || null;
  } catch (e) {
    console.warn(
      "rgaAgentNode: embedding failed; continuing without retrieval",
      (e as Error).message
    );
  }

  // Retrieve nearest chunks via MongoDB vectorSearch (if available)
  let similarChunks: Array<{
    docName?: string;
    chunkText?: string;
    score?: number;
  }> = [];
  if (vector) {
    try {
      similarChunks = await RagChunks.aggregate([
        {
          $vectorSearch: {
            queryVector: vector,
            index: "rga_index",
            path: "embedding",
            numCandidates: 50,
            limit: 5,
          },
        },
        {
          $project: {
            _id: 0,
            docName: 1,
            chunkText: 1,
            score: { $meta: "vectorSearchScore" },
          },
        },
      ]);
    } catch (e) {
      console.warn(
        "rgaAgentNode: vector search failed; continuing without chunks",
        (e as Error).message
      );
      similarChunks = [];
    }
  }

  const contextBlocks = (similarChunks || []).map(
    (c, i) =>
      `Source ${i + 1} (score=${((c.score ?? 0) as number).toFixed(3)} | ${
        c.docName ?? "unknown"
      }):\n${c.chunkText ?? ""}`
  );
  const dynamicContextSuffix = contextBlocks.length
    ? `\n\nRetrieved Sources:\n${contextBlocks.join("\n\n")}`
    : `\n\n<No matching sources retrieved>`;

  const dynamicConfig = {
    ...rga_ethify_cfg,
    context: `${rga_ethify_cfg.context}${dynamicContextSuffix}`,
  };

  const finalPrompt = buildPromptFromConfig(
    dynamicConfig,
    `USER QUESTION:\n${userInput}`
  );

  // Call the LLM
  let aiResponse = "";
  try {
    const llmResp: any = await model.invoke(userInput);
    if (typeof llmResp?.text === "string") aiResponse = llmResp.text;
    if (!aiResponse && Array.isArray(llmResp?.content)) {
      aiResponse = llmResp.content
        .map((p: any) => (typeof p === "string" ? p : p?.text || ""))
        .join("\n")
        .trim();
    }
    if (!aiResponse) aiResponse = "No response generated.";
  } catch (e) {
    console.warn("rgaAgentNode: model invocation failed", (e as Error).message);
    aiResponse = "I'm temporarily unable to answer. Please try again later.";
  }

  state.result = aiResponse;
  const aiResponseMessage = new AIMessage(aiResponse);
  return { messages: [...state.messages, aiResponseMessage] };
}
