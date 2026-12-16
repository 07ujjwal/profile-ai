"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ChatMessageProps {
  message: {
    role: "user" | "assistant";
    content: string;
  };
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isAssistant = message.role === "assistant";

  return (
    <div
      className={`flex w-full ${
        isAssistant ? "justify-start" : "justify-end"
      }`}
    >
      <div
        className={`max-w-[90%] rounded-2xl px-4 py-3 ${
          isAssistant
            ? "bg-slate-900 text-slate-200"
            : "bg-blue-600 text-white"
        }`}
      >
        {isAssistant ? (
          <div className="prose prose-invert prose-sm max-w-none
            prose-headings:text-white
            prose-headings:font-semibold
            prose-p:leading-7
            prose-strong:text-white
            prose-li:my-1
            prose-ul:my-3
            prose-ol:my-3
            prose-code:text-cyan-300
            prose-pre:bg-slate-950
            prose-pre:border
            prose-pre:border-slate-700
            prose-a:text-cyan-400">

            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>

          </div>
        ) : (
          <p className="whitespace-pre-wrap break-words">
            {message.content}
          </p>
        )}
      </div>
    </div>
  );
}