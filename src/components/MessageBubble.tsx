"use client";

import { Message } from "@/types";
import CorrectionCard from "./CorrectionCard";

interface MessageBubbleProps {
  message: Message;
  onReplay?: (blob: Blob) => void;
}

export default function MessageBubble({ message, onReplay }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[80%] space-y-2 ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
            isUser
              ? "bg-indigo-600 text-white rounded-br-md"
              : "bg-white text-gray-800 rounded-bl-md shadow-sm border border-gray-100"
          }`}
        >
          {message.content}
        </div>

        {!isUser && message.audioBlob && (
          <button
            onClick={() => onReplay?.(message.audioBlob!)}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-indigo-500 transition-colors ml-1"
          >
            <svg
              className="w-3.5 h-3.5"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M8 5v14l11-7z" />
            </svg>
            Replay
          </button>
        )}

        {!isUser && message.corrections && message.corrections.length > 0 && (
          <CorrectionCard corrections={message.corrections} />
        )}
      </div>
    </div>
  );
}
