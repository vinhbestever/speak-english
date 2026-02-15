"use client";

import { useState, useEffect, useRef } from "react";
import Header from "./Header";
import MessageBubble from "./MessageBubble";
import RecordButton from "./RecordButton";
import ApiKeyInput from "./ApiKeyInput";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { useConversation } from "@/hooks/useConversation";

const API_KEY_STORAGE_KEY = "speakeasy-api-key";

export default function ChatInterface() {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [mounted, setMounted] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { isRecording, startRecording, stopRecording } = useAudioRecorder();
  const { playAudio } = useAudioPlayer();
  const { messages, status, error, processAudio, clearConversation } =
    useConversation(apiKey || "");

  // Load API key from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(API_KEY_STORAGE_KEY);
    if (stored) {
      setApiKey(stored);
    } else {
      setShowApiKeyModal(true);
    }
    setMounted(true);
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleApiKeySubmit = (key: string) => {
    localStorage.setItem(API_KEY_STORAGE_KEY, key);
    setApiKey(key);
    setShowApiKeyModal(false);
  };

  const handleChangeApiKey = () => {
    setShowApiKeyModal(true);
  };

  const handleClear = () => {
    clearConversation();
  };

  const handleStartRecording = async () => {
    try {
      await startRecording();
    } catch {
      alert(
        "Could not access microphone. Please allow microphone permission and try again."
      );
    }
  };

  const handleStopRecording = async () => {
    try {
      const audioBlob = await stopRecording();
      const responseBlob = await processAudio(audioBlob);
      if (responseBlob) {
        await playAudio(responseBlob);
      }
    } catch {
      // Error is handled by useConversation
    }
  };

  const handleReplay = async (blob: Blob) => {
    try {
      await playAudio(blob);
    } catch {
      // Silently fail on replay errors
    }
  };

  if (!mounted) {
    return null;
  }

  return (
    <div className="flex flex-col h-dvh max-w-[640px] mx-auto bg-gray-50">
      <Header onClear={handleClear} onChangeApiKey={handleChangeApiKey} />

      {showApiKeyModal && <ApiKeyInput onSubmit={handleApiKeySubmit} />}

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-400">
            <svg
              className="w-12 h-12 mb-3 text-gray-300"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z"
              />
            </svg>
            <p className="text-sm font-medium">Start speaking to practice</p>
            <p className="text-xs mt-1">
              Tap the microphone button below and say something in English
            </p>
          </div>
        )}

        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            onReplay={handleReplay}
          />
        ))}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Record button */}
      <div className="pb-6 pt-3 bg-gray-50">
        <RecordButton
          status={status}
          isRecording={isRecording}
          onStartRecording={handleStartRecording}
          onStopRecording={handleStopRecording}
        />
      </div>
    </div>
  );
}
