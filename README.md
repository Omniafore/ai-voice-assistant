# ∀ OMNIAFORE — AI Voice Assistant

Real-time conversational AI Voice Assistant powered by **Deepgram Nova-3** (Speech-to-Text), **Gemini 3.8 Flash** (`gemini-3.8-flash`), and **Deepgram Aura-2** (`aura-2-thalia-en` Text-to-Speech), with a built-in browser fallback so the live demo always works.

## Why `gemini-3.8-flash` with Deepgram?
- **`gemini-3.8-flash`** is the REST API companion to **`gemini-3.8-live`**, making it ideal for free Vercel Serverless Functions alongside your **Deepgram Nova-3 + Aura-2** pipeline (keeping your API keys 100% server-side).
- **`gemini-3.8-live`** is Google's bidirectional WebSocket model for direct native audio-to-audio streaming (which bypasses Deepgram STT/TTS and requires a WebSocket session).

## Deploy Live on Vercel (Free)
1. Upload this folder to `https://github.com/Omniafore/ai-voice-assistant`.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Add these Environment Variables in Vercel Project Settings:
   - `DEEPGRAM_API_KEY` — Your Deepgram API key
   - `GEMINI_API_KEY` — Your Google AI Studio API key
   - `GEMINI_MODEL` *(optional)* — Defaults to `gemini-3.8-flash` (or set `gemini-3.5-flash-lite`)
4. Click **Deploy** — your live voice assistant URL is ready to embed in your OMNIAFORE portfolio!
