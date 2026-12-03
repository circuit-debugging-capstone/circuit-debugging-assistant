import { useState } from "react";

export type ChatTurn = {
  role: "user" | "assistant";
  content: string;
};

type ChatbotProps = {
  referenceFile: File | null;
  photoFile: File | null;
};

const API_URL = import.meta.env.VITE_CHAT_API_URL || "/api/chat/";

export default function Chatbot({ referenceFile, photoFile }: ChatbotProps) {
  const [provider, setProvider] = useState("");
  const [conversations, setConversations] = useState<
    Record<string, ChatTurn[]>
  >({});
  const messages = conversations[provider] ?? [];
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function appendMessage(turn: ChatTurn) {
    setConversations((previous) => ({
      ...previous,
      [provider]: [...(previous[provider] ?? []), turn],
    }));
  }

  async function handleSend() {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    if (!referenceFile || !photoFile) {
      setError(
        "Both a Reference Schematic image (PNG/JPG/WebP) and an Actual Circuit Photo are required.",
      );
      return;
    }

    setError(null);
    setIsLoading(true);

    const priorHistory = messages.slice(-12).map((turn) => ({
      ...turn,
      content: turn.content.slice(0, 2000),
    }));

    const userTurn: ChatTurn = { role: "user", content: trimmed };
    appendMessage(userTurn);
    setInput("");

    try {
      const formData = new FormData();
      formData.append("reference", referenceFile);
      formData.append("photo", photoFile);
      formData.append("message", trimmed);
      formData.append("history", JSON.stringify(priorHistory));
      if (provider) formData.append("provider", provider);

      const response = await fetch(API_URL, {
        method: "POST",
        body: formData,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const errMsg =
          data.error ||
          data.detail ||
          JSON.stringify(data) ||
          `Server error (${response.status})`;
        throw new Error(errMsg);
      }

      appendMessage({ role: "assistant", content: data.reply });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to connect to backend.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="w-120 border p-3 flex flex-col h-full">
      <div>
        <h2 className="font-bold">Circuit Photos Chat</h2>
        <label className="mt-2 flex items-center gap-2 text-sm">
          Chat provider
          <select
            className="border bg-white px-2 py-1"
            value={provider}
            disabled={isLoading}
            onChange={(event) => {
              setProvider(event.target.value);
              setError(null);
            }}
          >
            <option value="">Server default</option>
            <option value="openai">OpenAI</option>
            <option value="gemini">Google Gemini</option>
          </select>
        </label>
      </div>

      <hr className="-mx-3 mt-3 mb-3" />

      <div className="space-y-3 min-h-0 flex-1 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <p>
            Both panels start with the same sample photo. Upload your schematic
            and breadboard photo to compare them.
          </p>
        )}
        {messages.map((turn, index) => (
          <div
            key={index}
            className={`flex ${
              turn.role === "user" ? "justify-start" : "justify-end"
            }`}
          >
            <p
              className={`border p-2 max-w-[85%] whitespace-pre-wrap ${
                turn.role === "user" ? "bg-white" : "bg-gray-100"
              }`}
            >
              {turn.content}
            </p>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-end">
            <p className="border p-2 bg-gray-50 text-gray-500 italic">
              Analyzing circuit images...
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-2 p-2 border border-red-400 bg-red-50 text-red-700 text-xs">
          {error}
        </div>
      )}

      <div className="flex gap-2 mt-3 shrink-0">
        <input
          type="text"
          maxLength={2000}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
          placeholder="Ask about your circuit..."
          disabled={isLoading}
          className="flex-1 border px-3 py-2"
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={isLoading || !input.trim()}
          className="border font-bold px-3 py-2 cursor-pointer disabled:opacity-50"
        >
          {isLoading ? "..." : "Send"}
        </button>
      </div>
    </section>
  );
}
