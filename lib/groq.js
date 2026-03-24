// const fetch = require('node-fetch'); // Next.js has native fetch

const GROQ_API = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.1-8b-instant'; // Higher TPD limits on free tier

async function callGroq(prompt, system = '', maxTokens = 4000, retryCount = 0, options = {}) {
  const { temperature = 0.1, model = MODEL } = options;
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error('GROQ_API_KEY missing in server/.env');

  const messages = [];
  if (system) messages.push({ role: 'system', content: system });
  messages.push({ role: 'user', content: prompt });

  try {
    const res = await fetch(GROQ_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
      body: JSON.stringify({ model, messages, max_tokens: maxTokens, temperature }),
    });

    const data = await res.json();

    if (data.error) {
      // 429 is Rate Limit (TPM or TPD)
      if (res.status === 429 && retryCount < 4) { // Increase retries to 4
        let delay;
        const msg = data.error.message.toLowerCase();

        if (msg.includes('tpm') || msg.includes('tokens per minute')) {
          delay = 61000; // Wait a full minute for TPM quota to reset
          console.warn(`⚠️ TPM limit reached. Waiting 61 seconds to continue...`);
        } else {
          delay = Math.pow(2, retryCount) * 3000; // 3s, 6s, 12s, 24s...
          console.warn(`⚠️ Rate limited (429). Retrying in ${Math.round(delay / 1000)}s...`);
        }

        await new Promise(resolve => setTimeout(resolve, delay));
        return callGroq(prompt, system, maxTokens, retryCount + 1, options);
      }
      throw new Error(`Groq: ${data.error.message}`);
    }

    return data.choices[0].message.content.trim();
  } catch (err) {
    if (retryCount < 3 && !err.message.includes('GROQ_API_KEY')) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      return callGroq(prompt, system, maxTokens, retryCount + 1, options);
    }
    throw err;
  }
}

function parseJSON(text) {
  // 1. Clean markdown and whitespace
  let cleanText = text.replace(/```json|```/g, '').trim();

  try {
    return JSON.parse(cleanText);
  } catch (e) {
    // 2. Try to extract the first { ... } block
    const match = cleanText.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('AI response contains no JSON block');

    let jsonBlock = match[0];

    try {
      return JSON.parse(jsonBlock);
    } catch (innerError) {
      console.warn('JSON parse failed, attempting robust fix for raw control characters inside strings...');
      try {
        // Find all "string" blocks and escape any raw newlines/tabs within them
        const robustlyFixed = jsonBlock.replace(/"([^"\\]*(?:\\.[^"\\]*)*)"/g, (match) => {
          return match
            .replace(/\n/g, '\\n')
            .replace(/\r/g, '\\r')
            .replace(/\t/g, '\\t');
        });
        return JSON.parse(robustlyFixed);
      } catch (finalError) {
        // Extreme fallback: strip ALL control characters
        try {
          return JSON.parse(jsonBlock.replace(/[\u0000-\u001F]+/g, ' '));
        } catch (e) {
          throw new Error(`AI returned malformed JSON: ${innerError.message}`);
        }
      }
    }
  }
}

export { callGroq, parseJSON };
