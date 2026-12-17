"use client";

import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const markdownComponents: Components = {
  table: ({ children }) => (
    <div
      role="region"
      aria-label="Scrollable table"
      tabIndex={0}
      className="my-3 max-w-full overflow-x-auto overscroll-x-contain rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400"
    >
      <table className="m-0 min-w-[36rem] w-full table-auto border-collapse text-left text-xs">
        {children}
      </table>
    </div>
  ),
  th: ({ children }) => (
    <th className="min-w-24 break-words border-b border-slate-700 px-3 py-2 text-left align-top">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="min-w-24 break-words border-b border-slate-800 px-3 py-2 align-top">
      {children}
    </td>
  ),
  pre: ({ children }) => (
    <pre className="max-w-full overflow-x-auto">{children}</pre>
  ),
};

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
      className={`flex min-w-0 w-full ${
        isAssistant ? "justify-start" : "justify-end"
      }`}
    >
      <div
        className={`min-w-0 max-w-[90%] break-words rounded-2xl px-4 py-3 ${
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
            prose-p:break-words
            prose-strong:text-white
            prose-li:my-1
            prose-ul:my-3
            prose-ol:my-3
            prose-code:text-cyan-300
            prose-code:break-words
            prose-pre:bg-slate-950
            prose-pre:border
            prose-pre:border-slate-700
            prose-a:text-cyan-400">

            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={markdownComponents}
            >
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