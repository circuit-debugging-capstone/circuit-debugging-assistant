import { useState } from "react";
import send from "../assets/send.png";
import user from "../assets/user.png";
import robot from "../assets/robot.png";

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
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    setMessages((prev) => [...prev, userTurn]);
    setInput("");

    try {
      const formData = new FormData();
      formData.append("reference", referenceFile);
      formData.append("photo", photoFile);
      formData.append("message", trimmed);
      formData.append("history", JSON.stringify(priorHistory));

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

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to connect to backend.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="flex min-h-[25rem] flex-col rounded-xl bg-[var(--workbench-panel)] p-3">
      <div>
        <h2 className="font-bold">Circuit Photos Chat</h2>
      </div>

      <div className="my-3" />

      <div className="max-h-[24rem] min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <p>
            Both panels start with the same sample photo. Upload your schematic
            and breadboard photo to compare them.
          </p>
        )}
        {messages.map((turn, index) => (
          <div
            key={index}
            className={`flex items-center gap-2 ${
              turn.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {turn.role === "assistant" && (
              <div className="shrink-0 rounded-full bg-[var(--workbench-active)] p-2">
                <img src={robot} alt="Robot" className="h-7 w-7" />
              </div>
            )}

            <p
              className={`max-w-[85%] min-w-0 rounded-xl p-2 break-words whitespace-pre-wrap ${
                turn.role === "user"
                  ? "bg-[var(--workbench-accent-fill)] text-[color:var(--workbench-on-accent)]"
                  : "bg-[var(--workbench-message)]"
              }`}
            >
              {turn.content}
            </p>

            {turn.role === "user" && (
              <div className="shrink-0 rounded-full bg-[var(--workbench-active)] p-2">
                <img src={user} alt="User" className="h-7 w-7" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-end">
            <p className="rounded-xl bg-[var(--workbench-message)] p-2 text-[color:var(--workbench-muted)] italic">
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

      <div className="flex gap-2 mt-3 shrink-0 rounded-xl">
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
          className="min-w-0 flex-1 rounded-xl bg-[var(--workbench-canvas)] px-3 py-2 outline-none focus:ring-2 focus:ring-[var(--workbench-accent)]"
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={isLoading || !input.trim()}
          className="
            flex flex-row items-center justify-center gap-1
            bg-[var(--workbench-primary)]
            text-[color:var(--workbench-on-primary)]
            rounded-md
            border 
            font-bold 
            px-3 py-2 

            hover:enabled:bg-[var(--workbench-primary-hover)]
            hover:enabled:scale-[1.02] 
            active:enabled:scale-[0.98] 
            enabled:cursor-pointer 

            disabled:opacity-50
            disabled:cursor-not-allowed
          "
        >
          {isLoading ? (
            "..."
          ) : (
            <>
              Send
              <img
                src={send}
                alt="send icon"
                className="h-7 w-7 object-contain"
              />
            </>
          )}
        </button>
      </div>
    </section>
  );
}
