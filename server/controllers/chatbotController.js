import SymptomHistory from "../models/SymptomHistory.js";
import { generateMedicalChat } from "../utils/aiClient.js";


/**
 * @desc    Chat with AI about symptoms using local Ollama (qwen3.5)
 * @route   POST /api/chat
 * @access  Private (Patient)
 */
export const chatWithSymptomContext = async (req, res) => {
  try {
    const { messages, symptomHistoryId } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res
        .status(400)
        .json({ success: false, message: "Messages array is required" });
    }

    // 1. Fetch Context
    let symptomContext = "The patient is asking for health advice.";
    const history = symptomHistoryId
      ? await SymptomHistory.findById(symptomHistoryId)
      : await SymptomHistory.findOne({ user: req.user._id }).sort({
          createdAt: -1,
        });

    if (history) {
      const names = history.symptoms.map((s) => s.name).join(", ");
      symptomContext = `
        PATIENT CONTEXT:
        - Reported Symptoms: ${names}
        - Urgency: ${history.aiAnalysis.urgencyLevel}
        - Initial Advice Given: ${history.aiAnalysis.generalAdvice}
      `;
    }

    // 2. Build AI Request
    const systemPrompt = `
      You are a professional medical assistant for AI-Symp. 
      ${symptomContext}
      
      RULES:
      - Answer questions based on the symptoms provided.
      - DO NOT diagnose. Use "may indicate" or "possible".
      - ALWAYS include a medical disclaimer.
      - Be empathetic and concise.
    `;

    let aiResponse = "";
    try {
      const aiResult = await generateMedicalChat([
        { role: "system", content: systemPrompt },
        ...messages,
      ]);
      aiResponse = aiResult.content;
    } catch (err) {
      console.warn("[AI Chat Error]", err.message);

      const patientSymptoms = history
        ? history.symptoms.map((s) => s.name).join(", ")
        : "your symptoms";

      aiResponse = `I'm currently operating in automated mode. Regarding your symptoms (${patientSymptoms}): 

We've recorded your initial assessment. If you're experiencing severe pain, difficulty breathing, or high fever, please do not wait for a chat response and seek immediate care.

General advice for these symptoms often includes rest, monitoring for changes, and keeping a symptom diary to share with your ${
        history?.aiAnalysis?.recommendedSpecialization || "doctor"
      }. Would you like to know more about when to seek urgent care?`;
    }

    res.status(200).json({
      success: true,
      data: { role: "assistant", content: aiResponse, message: aiResponse },
    });
  } catch (error) {
    console.error("Chat Crash:", error);
    res.status(500).json({ success: false, message: "Chat unavailable." });
  }
};
