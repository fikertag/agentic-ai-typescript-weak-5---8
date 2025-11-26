"use client";
import { useState } from "react";
import { invokeGraph } from "@/ai/action/action";

export default function Page() {
  const [input, setInput] = useState<string>("");
  const [response, setResponse] = useState<string>("");

  const handleSubmit = async () => {
    try {
      // Call the server action which executes on the server
      const result = await invokeGraph(input);
      if (result.success) {
        setResponse(JSON.stringify(result.result, null, 2)); // Display the result
      } else {
        setResponse(`Error: ${result.error}`);
      }
    } catch (error) {
      console.error("Error invoking graph:", error);
      setResponse("An unexpected client-side error occurred.");
    }
  };

  return (
    <div>
      <input
        type="text"
        placeholder="Type your message..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
        className="border p-2 mb-4 w-full"
      />
      <button onClick={handleSubmit}>Send</button>
      {response && <pre className="mt-4 p-2 bg-gray-100">{response}</pre>}
    </div>
  );
}
