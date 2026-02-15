# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start dev server (http://localhost:3000)
- `npm run build` — production build (also runs type checking)
- `npm run lint` — run Next.js linter
- No test framework is configured yet

## Architecture

SpeakEasy is an English speaking practice app. The user records speech, the app transcribes it, gets an AI response with grammar corrections, and plays back the response as audio.

### Data Pipeline

The core flow is a 3-step sequential API pipeline orchestrated by `useConversation` hook:

1. **Record** → browser MediaRecorder captures audio blob
2. **STT** → `POST /api/speech-to-text` sends audio to OpenAI Whisper → returns transcript
3. **Chat** → `POST /api/chat` sends message history to GPT-4o-mini with `response_format: json_object` → returns `{ reply, corrections[] }`
4. **TTS** → `POST /api/text-to-speech` sends reply text to OpenAI TTS (voice: nova) → returns audio/mpeg blob
5. **Playback** → browser Audio element plays the response

### API Key Flow

The user's OpenAI API key is stored in `localStorage` (key: `speakeasy-api-key`) and passed to all API routes via the `x-api-key` request header. API routes create a fresh OpenAI client per request using `lib/openai-client.ts`. There are no server-side environment variables for the API key.

### Key Conventions

- All components and hooks are `"use client"` — the app is entirely client-rendered except API routes
- API routes live in `src/app/api/{name}/route.ts` (Next.js App Router convention)
- Chat API sends only the last 20 messages to control token costs
- Chat responses must be JSON `{ reply: string, corrections: Correction[] }` — enforced by the system prompt in `lib/system-prompt.ts` and OpenAI's `response_format: json_object`
- `ChatInterface` is the main orchestrator component that wires hooks (`useAudioRecorder`, `useAudioPlayer`, `useConversation`) together
- Audio recording has a 120-second safety limit (Whisper's 25MB file limit)
- Conversation state is ephemeral (React state only, no persistence beyond the page session)

### Tech Stack

- Next.js 15 (App Router) + TypeScript + React 19
- Tailwind CSS v4 (via `@tailwindcss/postcss`)
- OpenAI SDK (`openai` package) — Whisper, GPT-4o-mini, TTS
- Path alias: `@/*` maps to `./src/*`
