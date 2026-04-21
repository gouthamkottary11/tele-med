/**
 * Ollama Client Utility
 * Connects to the local Ollama instance running qwen3.5
 */

const OLLAMA_BASE_URL =
  process.env.OLLAMA_BASE_URL || process.env.OLLAMA_URL || "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "qwen3.5:latest";
const OLLAMA_TIMEOUT_MS = Number(process.env.OLLAMA_TIMEOUT_MS || 15000);

/**
 * Send a chat request to Ollama (OpenAI-compatible format)
 * @param {Array} messages - Array of {role, content} objects
 * @param {boolean} jsonMode - Whether to request JSON output
 * @returns {string} - The assistant's reply
 */
export const ollamaChat = async (messages, jsonMode = false) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), OLLAMA_TIMEOUT_MS);

  try {
    const body = {
      model: OLLAMA_MODEL,
      messages,
      stream: false,
      ...(jsonMode && { format: "json" }),
    };

    const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Ollama request failed (${response.status}): ${errText}`);
    }

    const data = await response.json();
    return data.message?.content || "";
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === "AbortError") {
      throw new Error(`Ollama request timed out after ${OLLAMA_TIMEOUT_MS / 1000} seconds`);
    }
    throw error;
  }
};

export { OLLAMA_MODEL };
