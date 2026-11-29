// Cloudflare Pages Function — POST /api/voice (Deepgram Nova-3 + Gemini 3.8 Flash + Aura-2)
const SYSTEM_PROMPTS = {
  agency: 'You are the OMNIAFORE studio intake voice agent. Answer in 1-2 short, warm, spoken sentences. Offer to schedule a discovery call or collect a project brief.',
  clinic: 'You are the City Care Clinic front-desk voice receptionist. Answer in 1-2 short, warm, spoken sentences about appointments and clinic hours.',
  school: 'You are the School Admissions voice desk for Session 2026-27. Answer in 1-2 short, clear, spoken sentences about Nursery-XII CBSE admissions and office hours.'
};

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export async function onRequestPost({ request, env }) {
  const headers = { 'Content-Type': 'application/json' };
  const dgKey = env.DEEPGRAM_API_KEY;
  const geminiKey = env.GEMINI_API_KEY;
  const geminiModel = env.GEMINI_MODEL || 'gemini-3.8-flash';
  const ttsModel = env.DEEPGRAM_TTS_MODEL || 'aura-2-thalia-en';

  if (!dgKey || !geminiKey) {
    return new Response(
      JSON.stringify({ error: 'Configure DEEPGRAM_API_KEY and GEMINI_API_KEY in Cloudflare Pages Variables' }),
      { status: 503, headers }
    );
  }

  try {
    const form = await request.formData();
    const persona = String(form.get('persona') || 'agency');
    let transcript = String(form.get('text') || '').trim();
    const audioFile = form.get('audio');

    // 1. Speech-to-Text via Deepgram Nova-3
    if (!transcript && audioFile && typeof audioFile.arrayBuffer === 'function') {
      const audioBuf = await audioFile.arrayBuffer();
      const sttRes = await fetch('https://api.deepgram.com/v1/listen?model=nova-3&smart_format=true', {
        method: 'POST',
        headers: {
          Authorization: `Token ${dgKey}`,
          'Content-Type': audioFile.type || 'audio/webm'
        },
        body: audioBuf
      });
      const sttData = await sttRes.json();
      transcript = sttData?.results?.channels?.[0]?.alternatives?.[0]?.transcript?.trim() || '';
    }

    if (!transcript) {
      return new Response(JSON.stringify({ error: 'No speech detected' }), { status: 400, headers });
    }

    // 2. Brain via Gemini 3.8 Flash
    const sysPrompt = SYSTEM_PROMPTS[persona] || SYSTEM_PROMPTS.agency;
    const llmRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${sysPrompt}\n\nCaller: ${transcript}\nReply:` }] }],
          generationConfig: { maxOutputTokens: 140 }
        })
      }
    );
    const llmData = await llmRes.json();
    const reply = llmData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || 'Thanks for calling. How else can I help you today?';

    // 3. Text-to-Speech via Deepgram Aura-2
    const ttsRes = await fetch(`https://api.deepgram.com/v1/speak?model=${encodeURIComponent(ttsModel)}`, {
      method: 'POST',
      headers: {
        Authorization: `Token ${dgKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ text: reply })
    });
    const ttsBuf = await ttsRes.arrayBuffer();
    const audioBase64 = arrayBufferToBase64(ttsBuf);

    return new Response(JSON.stringify({ transcript, reply, audioBase64, model: geminiModel }), { status: 200, headers });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Voice pipeline error' }), { status: 500, headers });
  }
}
