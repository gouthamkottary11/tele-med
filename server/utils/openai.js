import OpenAI from "openai";

const OPENAI_MODEL =
  process.env.OPENROUTER_MODEL || process.env.OPENAI_MODEL || "openai/gpt-4o-mini";

const apiKey = process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY || "missing_key";
const baseURL =
  process.env.OPENROUTER_BASE_URL ||
  process.env.OPENAI_BASE_URL ||
  (process.env.OPENROUTER_API_KEY ? "https://openrouter.ai/api/v1" : undefined);

const openai = new OpenAI({
  apiKey,
  baseURL,
  defaultHeaders: {
    "HTTP-Referer": process.env.CLIENT_URL || "http://localhost:5173",
    "X-Title": "AI-Symp",
  },
});

export { OPENAI_MODEL };
export default openai;

