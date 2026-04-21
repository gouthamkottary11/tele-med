import SymptomHistory from "../models/SymptomHistory.js";
import { generateMedicalJson } from "../utils/aiClient.js";
import { classifyUrgency } from "../utils/urgencyClassifier.js";

// ─── Rule-based fallback (used when AI is unavailable) ───────────────────────
const buildFallbackResponse = (symptomNames, preClassification) => {
  const level = preClassification.urgencyLevel;
  const joined = symptomNames.join(", ").toLowerCase();

  let possibleCondition = "General Medical Consultation Needed";
  let recommendedSpecialist = "General Physician";

  if (/chest|heart|cardiac|palpitation|pulse/.test(joined)) {
    possibleCondition = "Possible Cardiovascular Symptom";
    recommendedSpecialist = "Cardiologist / Emergency Medicine";
  } else if (/breath|lung|respir|cough|shortness/.test(joined)) {
    possibleCondition = "Possible Respiratory Condition";
    recommendedSpecialist = "Pulmonologist / General Physician";
  } else if (/headache|migraine|dizzy|vertigo|numb|tingl|seizure/.test(joined)) {
    possibleCondition = "Possible Neurological Symptom";
    recommendedSpecialist = "Neurologist";
  } else if (/stomach|nausea|vomit|abdomen|digest|diarrhea|constipat/.test(joined)) {
    possibleCondition = "Possible Gastrointestinal Issue";
    recommendedSpecialist = "Gastroenterologist";
  } else if (/joint|muscle|back|bone|fracture|pain|sprain/.test(joined)) {
    possibleCondition = "Possible Musculoskeletal Issue";
    recommendedSpecialist = "Orthopedic Surgeon / Physiotherapist";
  } else if (/skin|rash|itch|derm|allerg|hive/.test(joined)) {
    possibleCondition = "Possible Dermatological or Allergic Reaction";
    recommendedSpecialist = "Dermatologist";
  } else if (/eye|vision|sight|blurr/.test(joined)) {
    possibleCondition = "Possible Ocular Symptom";
    recommendedSpecialist = "Ophthalmologist";
  } else if (/ear|hear|throat|swallow/.test(joined)) {
    possibleCondition = "Possible ENT (Ear, Nose, Throat) Issue";
    recommendedSpecialist = "ENT Specialist";
  } else if (/urinar|kidney|bladder|burn/.test(joined)) {
    possibleCondition = "Possible Urological Condition";
    recommendedSpecialist = "Urologist";
  } else if (/fever|chills|sweat|fatigue/.test(joined)) {
    possibleCondition = "Possible Viral or Bacterial Infection";
    recommendedSpecialist = "General Physician";
  }

  const adviceByLevel = {
    High: `🚨 **EMERGENCY ACTION REQUIRED**: Your symptoms (especially ${joined}) indicate a high-risk situation. Please go to the nearest Emergency Room or call emergency services immediately. DO NOT wait. *Disclaimer: This is an automated rule-based assessment.*`,
    Medium: `⚠️ **PROMPT MEDICAL ATTENTION**: Your symptoms require a professional evaluation soon. We recommend booking an appointment with a ${recommendedSpecialist} within the next 24-48 hours. If symptoms worsen, seek emergency care. *Disclaimer: This is an automated rule-based assessment.*`,
    Low: `🟢 **MONITOR & CONSULT**: Your symptoms appear to be non-emergency at this time. However, if they persist for more than 3 days or interfere with daily life, please consult a ${recommendedSpecialist}. Rest and hydration are advised. *Disclaimer: This is an automated rule-based assessment.*`,
  };

  return {
    possibleCondition,
    urgencyLevel: level === "Unknown" ? "Low" : level,
    advice:
      adviceByLevel[level] ||
      "Please consult a medical professional for a comprehensive evaluation.",
    recommendedSpecialist,
  };
};


/**
 * @desc    Analyze symptoms and save to history
 * @route   POST /api/symptoms/analyze
 * @access  Private (Patient)
 */
export const analyzeSymptoms = async (req, res) => {
  try {
    const { symptoms } = req.body;

    if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one symptom.",
      });
    }

    const symptomNames = symptoms.map((s) =>
      typeof s === "string" ? s : s.name || ""
    );
    const preClassification = classifyUrgency(symptomNames);
    const preUrgency = preClassification.urgencyLevel;

    const prompt = `
      Act as a professional medical AI assistant. Analyze these symptoms: ${JSON.stringify(symptoms)}.
      Rule-based pre-check classified this as: ${preUrgency}.
      
      RESPONSE FORMAT (STRICT JSON only, no other text):
      {
        "possibleConditions": [{"condition": "Name", "description": "Quick info"}],
        "urgencyLevel": "Low" | "Medium" | "High",
        "advice": "Simple explanation + MANDATORY DISCLAIMER: Not a formal diagnosis.",
        "recommendedSpecialist": "Type of doctor"
      }
    `;

    let analysisData;
    let usedFallback = false;
    let aiModel = "rule-based-fallback";

    try {
      const aiResult = await generateMedicalJson([
        {
          role: "system",
          content:
            "You are a professional medical assistant. Always respond ONLY with valid JSON, no extra text.",
        },
        { role: "user", content: prompt },
      ]);
      analysisData = aiResult.data;
      aiModel = `${aiResult.provider}:${aiResult.model}`;
    } catch (aiError) {
      console.warn(`AI provider error: ${aiError.message}. Using rule-based fallback.`);
      const fb = buildFallbackResponse(symptomNames, preClassification);
      analysisData = {
        possibleConditions: [{ condition: fb.possibleCondition, description: fb.advice }],
        urgencyLevel: fb.urgencyLevel,
        advice: fb.advice,
        recommendedSpecialist: fb.recommendedSpecialist,
      };
      usedFallback = true;
    }

    // Map to DB Schema
    const dbUrgency = ["low", "medium", "high", "emergency"].includes(
      analysisData.urgencyLevel?.toLowerCase()
    )
      ? analysisData.urgencyLevel.toLowerCase()
      : "low";

    const conditions = Array.isArray(analysisData.possibleConditions)
      ? analysisData.possibleConditions.map((c) => ({
          condition: c.condition || "Unknown",
          confidenceScore: 0,
          description: c.description || analysisData.advice,
        }))
      : [
          {
            condition: "General Health Concern",
            confidenceScore: 0,
            description: analysisData.advice,
          },
        ];

    const symptomRecord = await SymptomHistory.create({
      user: req.user._id,
      symptoms,
      aiAnalysis: {
        possibleConditions: conditions,
        urgencyLevel: dbUrgency,
        recommendedSpecialization:
          analysisData.recommendedSpecialist || "General Physician",
        generalAdvice: analysisData.advice || "Consult a doctor.",
        analyzedAt: Date.now(),
        modelVersion: aiModel,
      },
      status: "analyzed",
    });

    res.status(201).json({
      success: true,
      data: {
        _id: symptomRecord._id,
        possibleCondition: conditions[0].condition,
        urgencyLevel: analysisData.urgencyLevel,
        advice: analysisData.advice,
        recommendedSpecialist: analysisData.recommendedSpecialist,
        isFallback: usedFallback,
        preClassification,
      },
    });
  } catch (error) {
    console.error("AI Analysis error:", error);
    res.status(500).json({ success: false, message: "Analysis failed." });
  }
};

export const getMyHistory = async (req, res) => {
  try {
    const history = await SymptomHistory.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.status(200).json({ success: true, data: history });
  } catch {
    res.status(500).json({ success: false, message: "Error fetching history" });
  }
};
