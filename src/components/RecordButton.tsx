"use client";

import { PipelineStatus } from "@/types";

interface RecordButtonProps {
  status: PipelineStatus;
  isRecording: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
}

const statusLabels: Record<PipelineStatus, string> = {
  idle: "Tap to speak",
  recording: "Listening... Tap to stop",
  transcribing: "Transcribing...",
  thinking: "Thinking...",
  speaking: "Speaking...",
};

export default function RecordButton({
  status,
  isRecording,
  onStartRecording,
  onStopRecording,
}: RecordButtonProps) {
  const isProcessing = status !== "idle" && status !== "recording";
  const disabled = isProcessing;

  const handleClick = () => {
    if (disabled) return;
    if (isRecording) {
      onStopRecording();
    } else {
      onStartRecording();
    }
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        onClick={handleClick}
        disabled={disabled}
        className={`w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-lg ${
          isRecording
            ? "bg-red-500 hover:bg-red-600 recording-pulse"
            : isProcessing
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-indigo-600 hover:bg-indigo-700 hover:scale-105 active:scale-95"
        }`}
        aria-label={statusLabels[status]}
      >
        {isProcessing ? (
          <svg
            className="w-6 h-6 text-white animate-spin"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        ) : isRecording ? (
          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        ) : (
          <svg
            className="w-6 h-6 text-white"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 1a4 4 0 014 4v6a4 4 0 01-8 0V5a4 4 0 014-4z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 11a7 7 0 01-14 0M12 19v3m-3 0h6"
            />
          </svg>
        )}
      </button>
      <span className="text-sm text-gray-500">{statusLabels[status]}</span>
    </div>
  );
}
