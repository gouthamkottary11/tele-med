import OpenAI from "openai";
import dotenv from "dotenv";
dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function testGPT() {
  console.log("🚀 Testing OpenAI Connection...");
  console.log("Using Key starting with:", process.env.OPENAI_API_KEY?.substring(0, 8) + "...");

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: "Hello, confirm you are working." }],
    });
    console.log("✅ SUCCESS! GPT Response:", response.choices[0].message.content);
  } catch (err) {
    if (err.status === 429) {
      console.error("❌ ERROR (429): You have no credits or your quota is exceeded.");
      console.error("👉 Fix: Go to https://platform.openai.com/settings/organization/billing and add at least $5.");
    } else {
      console.error("❌ ERROR:", err.message);
    }
  }
}

testGPT();
