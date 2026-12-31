require('dotenv').config({ quiet: true });
const express = require('express');
const path = require('path');

const { GROQ_API_KEY, GROQ_MODEL = 'openai/gpt-oss-120b', PORT = 5000 } = process.env;
if (!GROQ_API_KEY) {
  console.error('GROQ_API_KEY is missing. Add it to your .env file.');
  process.exit(1);
}

const SYSTEM = `You are the guide for India Explorer, a website about Indian culture and travel.
Answer only about India: states, food, festivals, clothing, dance, places and trip planning.
Use simple plain text in 2-5 sentences, or short "-" lists. No markdown tables or bold.
Do not invent facts. Ask users to verify prices, timings and permits.`;

const app = express();
app.use(express.static(path.join(__dirname, 'public'))); // only /public is visible
app.use(express.json({ limit: '50kb' }));

// Basic protection for your API quota: 20 messages per minute per visitor
const hits = new Map();
setInterval(() => hits.clear(), 60000);

app.post('/chat', async (req, res) => {
  const n = (hits.get(req.ip) || 0) + 1;
  hits.set(req.ip, n);
  if (n > 20) return res.status(429).json({ message: 'Too many messages. Wait a minute and try again.' });

  const { message, history } = req.body || {};
  if (typeof message !== 'string' || !message.trim() || message.length > 1000)
    return res.status(400).json({ message: 'Send a message of 1 to 1000 characters.' });

  const past = (Array.isArray(history) ? history : [])
    .filter(m => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string')
    .slice(-10)
    .map(m => ({ role: m.role, content: m.content.slice(0, 2000) }));

  const body = JSON.stringify({
    model: GROQ_MODEL,
    messages: [{ role: 'system', content: SYSTEM }, ...past, { role: 'user', content: message.trim() }],
    max_completion_tokens: 1000,
    ...(GROQ_MODEL.includes('gpt-oss') && { reasoning_effort: 'low' })
  });

  // Retry once on network errors, rate limits and server errors
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${GROQ_API_KEY}`, 'Content-Type': 'application/json' },
        body,
        signal: AbortSignal.timeout(20000)
      });
      const data = await r.json();
      const reply = data.choices?.[0]?.message?.content?.trim();
      if (r.ok && reply) return res.json({ reply });
      console.error('Groq error:', r.status, data.error?.message || 'empty reply');
      if (r.status < 500 && r.status !== 429) break;
    } catch (err) {
      console.error('Groq request failed:', err.message);
    }
    if (attempt === 1) await new Promise(ok => setTimeout(ok, 1000));
  }
  res.status(502).json({ message: 'The guide is unavailable right now. Please try again.' });
});

app.listen(PORT, () => console.log(`India Explorer running at http://localhost:${PORT}`));
