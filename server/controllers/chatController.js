const { generateText } = require("../utils/gemini");

const SYSTEM_INSTRUCTION = `You are PaperLingo AI, a helpful assistant for a paper-trading
and stock-market learning application. Answer clearly and concisely (typically 2-5 sentences or short bullet points) using clean markdown.
Help with stock market and trading concepts, technical analysis, risk management, portfolios and investing terms.
Never promise returns. Give educational information, not personalised financial advice.`;

const describeError = (error) => {
  const text = String(error?.message || "");

  if (/GEMINI_API_KEY is missing/.test(text)) {
    return "The chatbot is not set up: GEMINI_API_KEY is missing on the server.";
  }
  if ([401, 403].includes(error?.status) || /api key/i.test(text)) {
    return "The chatbot's API key was rejected. Create a new Gemini key and update the server.";
  }
  if (error?.status === 429) {
    return "The chatbot has reached its usage limit. Please try again later.";
  }
  return "The chatbot is unavailable right now. Please try again in a moment.";
};

const formatContents = (message, history) => {
  if (!Array.isArray(history) || history.length === 0) {
    return message;
  }

  const recentTurns = history
    .slice(-6)
    .filter((item) => item && typeof item.message === "string" && item.message.trim())
    .map((item) => ({
      role: item.type === "user" ? "user" : "model",
      parts: [{ text: item.message.slice(0, 1000) }],
    }));

  return [...recentTurns, { role: "user", parts: [{ text: message }] }];
};

const generateChatResponse = async (req, res) => {
  const message = typeof req.body.message === "string" ? req.body.message.trim() : "";
  const history = req.body.history;

  if (!message) {
    return res.status(400).json({ message: "Message is required." });
  }

  if (message.length > 1000) {
    return res.status(400).json({ message: "Please keep your message under 1000 characters." });
  }

  try {
    const response = await generateText({
      contents: formatContents(message, history),
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        maxOutputTokens: 350,
        temperature: 0.5,
      },
      timeoutMs: 10000,
    });

    return res.status(200).json({ response });
  } catch (error) {
    console.error("Chatbot error:", error.message);
    return res.status(502).json({ message: describeError(error) });
  }
};

module.exports = { generateChatResponse };
