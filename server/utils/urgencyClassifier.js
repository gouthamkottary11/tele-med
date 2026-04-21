/**
 * urgencyClassifier.js
 * ---------------------
 * Rule-based symptom urgency categorization.
 * Acts as a fast pre-check before sending symptoms to the AI model.
 *
 * Urgency Levels:
 *  - High   → Potentially life-threatening. Go to ER immediately.
 *  - Medium → Needs medical attention within 24 hours.
 *  - Low    → Monitor at home; see a doctor if it worsens.
 */

// ---------------------------------------------------------------------------
// Symptom keyword lists (order matters: High is checked before Medium, etc.)
// ---------------------------------------------------------------------------

const HIGH_URGENCY_KEYWORDS = [
  "chest pain",
  "chest tightness",
  "severe chest",
  "breathing difficulty",
  "difficulty breathing",
  "shortness of breath",
  "can't breathe",
  "cannot breathe",
  "severe bleeding",
  "heavy bleeding",
  "uncontrolled bleeding",
  "coughing blood",
  "vomiting blood",
  "unconscious",
  "loss of consciousness",
  "stroke",
  "heart attack",
  "seizure",
  "severe allergic",
  "anaphylaxis",
];

const MEDIUM_URGENCY_KEYWORDS = [
  "high fever",
  "fever above 103",
  "persistent vomiting",
  "vomiting repeatedly",
  "vomiting for hours",
  "severe nausea",
  "severe abdominal pain",
  "severe stomach pain",
  "ear infection",
  "urinary tract infection",
  "uti",
  "rash spreading",
  "infected wound",
  "dehydration",
  "dizziness",
  "blurred vision",
  "persistent cough",
  "swollen joints",
];

const LOW_URGENCY_KEYWORDS = [
  "mild headache",
  "headache",
  "common cold",
  "runny nose",
  "stuffy nose",
  "sore throat",
  "mild fever",
  "sneezing",
  "cough",
  "minor cut",
  "bruise",
  "muscle ache",
  "fatigue",
  "mild nausea",
  "indigestion",
  "heartburn",
  "mild rash",
  "itching",
  "back pain",
  "mild pain",
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Normalises text: lowercase + collapse whitespace.
 * @param {string} text
 * @returns {string}
 */
const normalise = (text) => text.toLowerCase().replace(/\s+/g, " ").trim();

/**
 * Checks whether any keyword from `keywords` appears inside `text`.
 * @param {string}   text
 * @param {string[]} keywords
 * @returns {{ matched: boolean, matchedKeyword: string|null }}
 */
const matchesAny = (text, keywords) => {
  const normalised = normalise(text);
  for (const kw of keywords) {
    if (normalised.includes(kw)) {
      return { matched: true, matchedKeyword: kw };
    }
  }
  return { matched: false, matchedKeyword: null };
};

// ---------------------------------------------------------------------------
// Main classifier
// ---------------------------------------------------------------------------

/**
 * Classifies an array of symptom strings into a single urgency level.
 *
 * The function evaluates ALL symptoms and returns the highest urgency found,
 * along with metadata about which symptoms triggered that level.
 *
 * @param {string[]} symptoms  – Array of symptom strings from the user.
 * @returns {{
 *   urgencyLevel:  "High" | "Medium" | "Low" | "Unknown",
 *   matchedSymptoms: string[],
 *   triggers: Array<{ symptom: string, keyword: string, level: string }>,
 *   immediateAction: string
 * }}
 */
export const classifyUrgency = (symptoms) => {
  if (!Array.isArray(symptoms) || symptoms.length === 0) {
    return {
      urgencyLevel: "Unknown",
      matchedSymptoms: [],
      triggers: [],
      immediateAction:
        "No symptoms provided. Please describe your symptoms to receive guidance.",
    };
  }

  const triggers = [];

  for (const symptom of symptoms) {
    // Check High first
    const highCheck = matchesAny(symptom, HIGH_URGENCY_KEYWORDS);
    if (highCheck.matched) {
      triggers.push({ symptom, keyword: highCheck.matchedKeyword, level: "High" });
      continue;
    }

    // Then Medium
    const medCheck = matchesAny(symptom, MEDIUM_URGENCY_KEYWORDS);
    if (medCheck.matched) {
      triggers.push({ symptom, keyword: medCheck.matchedKeyword, level: "Medium" });
      continue;
    }

    // Then Low
    const lowCheck = matchesAny(symptom, LOW_URGENCY_KEYWORDS);
    if (lowCheck.matched) {
      triggers.push({ symptom, keyword: lowCheck.matchedKeyword, level: "Low" });
    }
    // If no match, symptom is left unclassified (AI will handle nuance)
  }

  // Determine the highest urgency across all triggers
  const levelPriority = { High: 3, Medium: 2, Low: 1 };
  let topLevel = triggers.length > 0 ? "Low" : "Unknown";
  const matchedSymptoms = [];

  for (const t of triggers) {
    if (levelPriority[t.level] > (levelPriority[topLevel] ?? 0)) {
      topLevel = t.level;
    }
    matchedSymptoms.push(t.symptom);
  }

  return {
    urgencyLevel: topLevel,
    matchedSymptoms,
    triggers,
    immediateAction: getImmediateAction(topLevel),
  };
};

// ---------------------------------------------------------------------------
// Action messaging
// ---------------------------------------------------------------------------

/**
 * Returns a plain-English action recommendation for the given urgency level.
 * @param {"High"|"Medium"|"Low"|"Unknown"} level
 * @returns {string}
 */
const getImmediateAction = (level) => {
  switch (level) {
    case "High":
      return "⚠️ EMERGENCY: Your symptoms may be life-threatening. Call emergency services (911) or go to the nearest Emergency Room immediately. Do NOT wait.";
    case "Medium":
      return "🟡 CAUTION: Your symptoms require medical attention. Please visit a clinic or urgent care centre within the next 24 hours or sooner if they worsen.";
    case "Low":
      return "🟢 MONITOR: Your symptoms appear mild. Rest, stay hydrated, and consult a doctor if they persist beyond 48 hours or worsen.";
    default:
      return "ℹ️ Please describe your symptoms in detail so we can assess the urgency correctly.";
  }
};

// ---------------------------------------------------------------------------
// Standalone demo (run with: node urgencyClassifier.js)
// ---------------------------------------------------------------------------

// Uncomment the block below to test this file directly with `node`:
/*
const testCases = [
  ["chest pain", "shortness of breath"],
  ["high fever", "persistent vomiting"],
  ["mild headache", "common cold", "runny nose"],
  ["dizziness", "severe stomach pain"],
  ["random symptom xyz"],
];

for (const symptoms of testCases) {
  const result = classifyUrgency(symptoms);
  console.log(`\nSymptoms: ${symptoms.join(", ")}`);
  console.log(`Urgency : ${result.urgencyLevel}`);
  console.log(`Action  : ${result.immediateAction}`);
  console.log(`Triggers:`, result.triggers);
}
*/
