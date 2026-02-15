"use client";

import { useState, useCallback } from "react";
import { Message, PipelineStatus } from "@/types";

export function useConversation(apiKey: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<PipelineStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const headers = { "x-api-key": apiKey };

  const clearConversation = useCallback(() => {
    setMessages([]);
    setError(null);
    setStatus("idle");
  }, []);

  const processAudio = useCallback(
    async (audioBlob: Blob) => {
      setError(null);

      try {
        // Step 1: Speech to text
        setStatus("transcribing");
        const formData = new FormData();
        formData.append("audio", audioBlob);

        const sttRes = await fetch("/api/speech-to-text", {
          method: "POST",
          headers,
          body: formData,
        });

        if (!sttRes.ok) {
          const err = await sttRes.json();
          throw new Error(err.error || "Transcription failed");
        }

        const { text } = await sttRes.json();

        if (!text?.trim()) {
          throw new Error("Could not detect any speech. Please try again.");
        }

        // Add user message
        const userMessage: Message = {
          id: crypto.randomUUID(),
          role: "user",
          content: text,
        };
        setMessages((prev) => [...prev, userMessage]);

        // Step 2: Chat
        setStatus("thinking");
        const chatMessages = [
          ...messages.map((m) => ({ role: m.role, content: m.content })),
          { role: "user", content: text },
        ];

        const chatRes = await fetch("/api/chat", {
          method: "POST",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({ messages: chatMessages }),
        });

        if (!chatRes.ok) {
          const err = await chatRes.json();
          throw new Error(err.error || "Chat request failed");
        }

        const { reply, corrections } = await chatRes.json();

        // Step 3: Text to speech
        setStatus("speaking");
        const ttsRes = await fetch("/api/text-to-speech", {
          method: "POST",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({ text: reply }),
        });

        if (!ttsRes.ok) {
          const err = await ttsRes.json();
          throw new Error(err.error || "Text-to-speech failed");
        }

        const audioArrayBuffer = await ttsRes.arrayBuffer();
        const responseAudioBlob = new Blob([audioArrayBuffer], {
          type: "audio/mpeg",
        });

        // Add assistant message
        const assistantMessage: Message = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: reply,
          corrections: corrections.length > 0 ? corrections : undefined,
          audioBlob: responseAudioBlob,
        };
        setMessages((prev) => [...prev, assistantMessage]);

        setStatus("idle");
        return responseAudioBlob;
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Something went wrong";
        setError(message);
        setStatus("idle");
        return null;
      }
    },
    [apiKey, messages]
  );

  return { messages, status, error, processAudio, clearConversation };
}
