export interface Correction {
  original: string;
  corrected: string;
  explanation: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  corrections?: Correction[];
  audioBlob?: Blob;
}

export interface ChatResponse {
  reply: string;
  corrections: Correction[];
}

export type RecordingState = "idle" | "recording" | "processing";

export type PipelineStatus =
  | "idle"
  | "recording"
  | "transcribing"
  | "thinking"
  | "speaking";
