"use client";

import { useState } from "react";
import { InterruptBubble } from "@/components/ai-elements/interuptBubble";
export default function ChatPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<
    Array<{ role: "user" | "assistant"; content: string }>
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [interrupt, setInterrupt] = useState<any>(null); // ← added

  const threadId = "conversation_123cvd4";

  const sendMessage = async (userInput?: string, interruptResponse?: any) => {
    if (isLoading) return;
    setIsLoading(true);
    setInterrupt(null);

    if (userInput) {
      setMessages((prev) => [...prev, { role: "user", content: userInput }]);
    }

    const res = await fetch("/api/graph", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userInput,
        thread_id: threadId,
        interruptResponse,
      }),
    });

    if (!res.ok || !res.body) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Error: Server error" },
      ]);
      setIsLoading(false);
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let assistantContent = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split("\n");

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        if (line.startsWith("event: interrupt")) {
          console.log("UI: Interrupt event received"); // Add this line

          // Find the data line after the event
          for (let j = i + 1; j < lines.length; j++) {
            if (lines[j].startsWith("data: ")) {
              const interruptData = JSON.parse(lines[j].slice(6));
              setInterrupt(interruptData);
              setIsLoading(false);
              return;
            }
          }
        }

        if (line.startsWith("data: ")) {
          try {
            const data = JSON.parse(line.slice(6));
            console.log("UI: Data received:", data); // Add this line
            if (data.messages && Array.isArray(data.messages)) {
              const newMessages = data.messages.map((msg: any) => {
                let content = msg.content || msg.kwargs?.content || "";
                if (typeof content === "object") {
                  content = JSON.stringify(content);
                }
                const role =
                  msg.id?.[2] === "HumanMessage" ? "user" : "assistant";
                return { role, content };
              });
              setMessages(newMessages);
            }
          } catch (e) {
            console.error("Error parsing data:", e);
          }
        }
      }
    }

    setIsLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const msg = input.trim();
    setInput("");
    sendMessage(msg);
  };

  const handleApprove = () => {
    sendMessage(undefined, { decisions: [{ type: "approve" }] });
  };

  const handleReject = () => {
    sendMessage(undefined, {
      decisions: [{ type: "reject", message: "I don't want this action" }],
    });
  };

  const handleEdit = (editedArgs: any) => {
    const action = interrupt.actionRequests[0];
    sendMessage(undefined, {
      decisions: [
        {
          type: "edit",
          editedAction: {
            name: action.name,
            args: editedArgs,
          },
        },
      ],
    });
  };

  return (
    <div className="container mx-auto flex flex-col h-screen max-w-4xl p-4">
      <div className="flex-1 overflow-y-auto mb-4 space-y-4">
        {messages.length === 0 && (
          <p className="text-center text-gray-500 mt-10">
            Start the conversation...
          </p>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg whitespace-pre-wrap ${
                msg.role === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-900"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {isLoading && !interrupt && (
          <div className="flex justify-start">
            <div className="bg-gray-200 text-gray-900 px-4 py-2 rounded-lg">
              Thinking...
            </div>
          </div>
        )}
        {interrupt && (
          <InterruptBubble
            interrupt={interrupt}
            onApprove={handleApprove}
            onReject={handleReject}
            onEdit={handleEdit}
          />
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isLoading}
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition"
        >
          Send
        </button>
      </form>
    </div>
  );
}
