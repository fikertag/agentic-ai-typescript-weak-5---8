import { graph } from "@/ai/graph/graph";

export default async function Page() {
  const result = await graph.invoke({
    userInput: "Hello, Agentic AI!",
  });

  return <div>Result: {JSON.stringify(result)}</div>;
}
