// Test script using native fetch

async function testOllama() {
  console.log("🚀 Testing Ollama Connection...");
  const body = {
    model: "qwen3.5:latest",
    messages: [{ role: "user", content: "Hi" }],
    stream: false
  };

  try {
    const response = await fetch("http://127.0.0.1:11434/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log("✅ SUCCESS! Ollama Response:", data.message.content);
  } catch (err) {
    console.error("❌ ERROR connecting to Ollama:", err.message);
    console.log("👉 Make sure Ollama is running (`ollama serve`) and the model is pulled (`ollama pull qwen3.5:latest`).");
  }
}

testOllama();
