"use server";

import { graph } from "@/ai/graph/graph";

export async function invokeGraph(userInput: string) {
  try {
    const result = await graph.invoke({ userInput });
    // Process the result as needed
    return { success: true, result };
  } catch (error) {
    console.error("Error invoking graph:", error);
    return { success: false, error: "Failed to invoke AI graph" };
  }
}
