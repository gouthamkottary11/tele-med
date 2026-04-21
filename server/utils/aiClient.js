import openai, { OPENAI_MODEL } from "./openai.js";
import { ollamaChat, OLLAMA_MODEL } from "./ollama.js";

const hasCloudAIKey = Boolean(
  (process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY) &&
    (process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY) !== "missing_key" &&
    !(process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY).includes("your_")
);

const providerPreference = (process.env.AI_PROVIDER || "auto").toLowerCase();

const getProviderOrder = () => {
  if (providerPreference === "openai") return ["openai"];
  if (providerPreference === "openrouter") return ["openai"];
  if (providerPreference === "ollama") return ["ollama"];
  return hasCloudAIKey ? ["openai", "ollama"] : ["ollama"];
};

const parseJsonFromText = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("AI response did not contain valid JSON");
    return JSON.parse(match[0]);
  }
};

const callOpenAI = async (messages, { jsonMode = false } = {}) => {
  if (!hasCloudAIKey) {
    throw new Error("Cloud AI API key is not configured");
  }

  const response = await openai.chat.completions.create({
    model: OPENAI_MODEL,
    messages,
    temperature: 0.2,
    ...(jsonMode && { response_format: { type: "json_object" } }),
  });

  return response.choices?.[0]?.message?.content || "";
};

export const generateMedicalJson = async (messages) => {
  const errors = [];

  for (const provider of getProviderOrder()) {
    try {
      const content =
        provider === "openai"
          ? await callOpenAI(messages, { jsonMode: true })
          : await ollamaChat(messages, true);

      return {
        data: parseJsonFromText(content),
        provider,
        model: provider === "openai" ? OPENAI_MODEL : OLLAMA_MODEL,
      };
    } catch (error) {
      errors.push(`${provider}: ${error.message}`);
    }
  }

  throw new Error(errors.join(" | "));
};

export const generateMedicalChat = async (messages) => {
  const errors = [];

  for (const provider of getProviderOrder()) {
    try {
      const content =
        provider === "openai" ? await callOpenAI(messages) : await ollamaChat(messages);

      return {
        content,
        provider,
        model: provider === "openai" ? OPENAI_MODEL : OLLAMA_MODEL,
      };
    } catch (error) {
      errors.push(`${provider}: ${error.message}`);
    }
  }

  throw new Error(errors.join(" | "));
};
