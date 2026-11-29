export const config = { api: { bodyParser: false } };

const SYSTEM_PROMPTS = {
  agency: 'You are the OMNIAFORE studio intake voice agent. Answer in 1-2 short, warm, spoken sentences. Offer to schedule a discovery call or collect a project brief.',
  clinic: 'You are the City Care Clinic front-desk voice receptionist. Answer in 1-2 short, warm, spoken sentences about appointments and clinic hours.',
  school: 'You are the School Admissions voice desk for Session 2026-27. Answer in 1-2 short, clear, spoken sentences about Nursery-XII CBSE admissions and office hours.'
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const dgKey = process.env.DEEPGRAM_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;
  const geminiModel = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  const ttsModel = process.env.DEEPGRAM_TTS_MODEL || 'aura-2-thalia-en';

  if (!dgKey || !geminiKey) {
    return res.status(503).json({ error: 'Configure DEEPGRAM_API_KEY and GEMINI_API_KEY in Vercel Environment Variables' });
  }

  try {
    // Parse multipart FormData via standard Web Request API
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const rawBody = Buffer.concat(chunks);
    const webReq = new Request('http://localhost/api/voice', {
      method: 'POST',
      headers: req.headers,
      body: rawBody
    });
    const form = await webReq.formData();
    const persona = String(form.get('persona') || 'agency');
    let transcript = String(form.get('text') || '').trim();
    const audioFile = form.get('audio');

    // 1. Speech-to-Text via Deepgram Nova-3 (if caller spoke into mic)
    if (!transcript && audioFile && typeof audioFile.arrayBuffer === 'function') {
      const audioBuf = Buffer.from(await audioFile.arrayBuffer());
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
      return res.status(400).json({ error: 'No speech detected' });
    }

    // 2. Brain via Gemini 3.8 Flash (REST companion to Gemini 3.8 Live)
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
    const ttsBuf = Buffer.from(await ttsRes.arrayBuffer());
    const audioBase64 = ttsBuf.toString('base64');

    return res.status(200).json({ transcript, reply, audioBase64, model: geminiModel });
  } catch (err) {
    return res.status(500).json({ error: 'Voice pipeline error' });
  }
}
