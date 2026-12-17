const { GoogleGenAI } = require("@google/genai");

// Fast, verified models first so chat and quiz respond in ~1-2s instead of timing out.
const MODELS = [
  process.env.GEMINI_MODEL,
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
].filter(Boolean);

let cachedClient = null;
let cachedApiKey = null;

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing");
  }
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({ apiKey });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

async function generateText({ contents, config = {}, timeoutMs = 8000 }) {
  const ai = getClient();
  let lastError;

  for (const model of MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: { ...config, abortSignal: AbortSignal.timeout(timeoutMs) },
      });

      if (response.text) return response.text;
      lastError = new Error("Gemini returned an empty response");
    } catch (error) {
      lastError = error;
      console.error(`[AI] ${model} failed:`, error.message);

      // A bad key fails for every model.
      if ([401, 403].includes(error.status) || /api key/i.test(error.message)) break;
    }
  }

  throw lastError;
}

module.exports = { generateText };
