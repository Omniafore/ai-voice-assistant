<div align="center">

<a href="https://omniafore.github.io/Portfolio/">
  <img src="./assets/banner.svg" alt="OMNIAFORE — AI Voice Assistant" width="100%" />
</a>

<br /><br />

<p>
  <img src="https://img.shields.io/badge/Deepgram_Nova--3_STT-2563EB?style=for-the-badge" alt="Deepgram Nova-3 STT" />
  <img src="https://img.shields.io/badge/Gemini_3.8_Flash-05070A?style=for-the-badge&logo=googlegemini&logoColor=60A5FA" alt="Gemini 3.8 Flash" />
  <img src="https://img.shields.io/badge/Deepgram_Aura--2_TTS-059669?style=for-the-badge" alt="Deepgram Aura-2 TTS" />
  <img src="https://img.shields.io/badge/Vercel_Serverless-05070A?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel Serverless" />
</p>

<p>
  <em>Real-time conversational voice AI that answers calls, qualifies leads, and books appointments 24/7.</em>
</p>

</div>

---

### Overview

**OMNIAFORE AI Voice Assistant** is a live conversational voice console built by [OMNIAFORE](https://omniafore.github.io/Portfolio/). It chains **Deepgram Nova-3** (Speech-to-Text), **Gemini 3.8 Flash** (`gemini-3.8-flash`), and **Deepgram Aura-2** (`aura-2-thalia-en` Text-to-Speech) behind a secure Vercel Serverless proxy—paired with a 60fps reactive voice orb and an automatic browser-speech fallback so visitors can test it anytime.

---

### Key Capabilities

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>End-to-End Voice Pipeline</strong><br />
      Captures live microphone audio, transcribes via <strong>Deepgram Nova-3</strong>, reasons with <strong>Gemini 3.8 Flash</strong>, and speaks back with <strong>Deepgram Aura-2</strong>.
    </td>
    <td width="50%" valign="top">
      <strong>3 Switchable Business Personas</strong><br />
      Demo live calls as <em>OMNIAFORE Intake</em>, <em>Clinic Receptionist</em>, or <em>School Helpdesk</em> with one-click caller scenarios.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>60fps Reactive Voice Visualizer</strong><br />
      Smooth HTML5 Canvas orbital waveform responds dynamically across <em>Listening</em>, <em>Thinking</em>, and <em>Speaking</em> states.
    </td>
    <td width="50%" valign="top">
      <strong>Server-Side Key Security</strong><br />
      Both <code>DEEPGRAM_API_KEY</code> and <code>GEMINI_API_KEY</code> remain strictly inside Vercel Environment Variables—never exposed in client HTML.
    </td>
  </tr>
</table>

---

### Architecture Flow

```text
Caller Mic (WebM) ──▶ POST /api/voice (Vercel)
                           ├── 1. Deepgram Nova-3 (Speech-to-Text)
                           ├── 2. Gemini 3.8 Flash (Conversational Brain)
                           └── 3. Deepgram Aura-2 (Natural Voice Audio)
                                       │
Browser Speaker ◀── Base64 MP3 + Live Transcript + Action Log
```

> **Model Note (`gemini-3.8-flash` vs `gemini-3.8-live`):** This pipeline uses `gemini-3.8-flash` because it runs over standard HTTP inside free Vercel Serverless Functions alongside your Deepgram Nova-3 + Aura-2 keys. Google's `gemini-3.8-live` is designed for persistent bidirectional WebSocket native-audio sessions (which bypass Deepgram STT/TTS).

---

### Repository Structure

```text
ai-voice-assistant/
├── index.html          # Voice console UI, 60fps reactive orb, mic capture & browser fallback
├── api/
│   └── voice.js        # Vercel Serverless voice pipeline (Deepgram Nova-3 + Gemini 3.8 + Aura-2)
├── assets/
│   └── banner.svg      # Repository hero banner
├── vercel.json         # Clean URLs configuration
└── README.md
```

---

### Environment Variables (Vercel)

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `DEEPGRAM_API_KEY` | Yes | — | Deepgram API key for Nova-3 STT and Aura-2 TTS |
| `GEMINI_API_KEY` | Yes | — | Google AI Studio API key |
| `GEMINI_MODEL` | Optional | `gemini-3.8-flash` | Switchable to `gemini-3.5-flash-lite` |
| `DEEPGRAM_TTS_MODEL` | Optional | `aura-2-thalia-en` | Any supported Deepgram Aura-2 voice ID |

---

### Quick Deployment on Vercel

1. Push this repository to `https://github.com/Omniafore/ai-voice-assistant`.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Add `DEEPGRAM_API_KEY` and `GEMINI_API_KEY` in **Project Settings → Environment Variables**.
4. Click **Deploy** and test live with your microphone or sample caller prompts.

---

<div align="center">

Built by **[∀ OMNIAFORE](https://omniafore.github.io/Portfolio/)** &nbsp;·&nbsp; **[omniafore@gmail.com](mailto:omniafore@gmail.com)** &nbsp;·&nbsp; **[@Omniafore](https://github.com/Omniafore)**

</div>
