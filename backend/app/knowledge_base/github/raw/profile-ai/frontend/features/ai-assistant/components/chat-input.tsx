
"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { LoaderCircle, Send } from "lucide-react";

interface ChatInputProps {
  isLoading: boolean;
  onSend: (question: string) => void;
}

export default function ChatInput({
  isLoading,
  onSend,
}: ChatInputProps) {
  const [value, setValue] = useState("");

  // Submit the message
  function handleSubmit(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();

    const question = value.trim();

    if (!question || isLoading) {
      return;
    }

    onSend(question);
    setValue("");
  }

  // Send message on Enter, but allow new lines with Shift + Enter
  function handleKeyDown(
    event: KeyboardEvent<HTMLTextAreaElement>,
  ) {
    const isEnterPressed = event.key === "Enter";
    const isShiftPressed = event.shiftKey;
    const isComposing = event.nativeEvent.isComposing;

    if (isEnterPressed && !isShiftPressed && !isComposing) {
      event.preventDefault();
      handleSubmit();
    }
  }

  const isSendDisabled = !value.trim() || isLoading;

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-white/10 p-3"
    >
      <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-[#050914] p-2 focus-within:border-cyan-400/40">
        {/* Message input */}
        <textarea
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about the portfolio..."
          rows={1}
          maxLength={1000}
          disabled={isLoading}
          className="max-h-28 min-h-10 flex-1 resize-none bg-transparent px-2 py-2.5 text-sm text-white outline-none placeholder:text-slate-600"
        />

        {/* Send button */}
        <button
          type="submit"
          aria-label="Send message"
          disabled={isSendDisabled}
          className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white disabled:opacity-40"
        >
          {isLoading ? (
            <LoaderCircle
              size={16}
              className="animate-spin"
            />
          ) : (
            <Send size={16} />
          )}
        </button>
      </div>

      {/* Keyboard shortcut hint */}
      <p className="mt-2 text-center text-[10px] text-slate-600">
        Enter to send · Shift + Enter for a new line
      </p>
    </form>
  );
}
