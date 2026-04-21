
import mongoose from "mongoose";

// Sub-schema for each individual symptom entry
const symptomEntrySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Symptom name is required"],
      trim: true,
    },

    severity: {
      type: String,
      enum: {
        values: ["mild", "moderate", "severe"],
        message: "Severity must be mild, moderate, or severe",
      },
      required: [true, "Severity is required"],
    },

    duration: {
      value: { type: Number, required: true, min: 1 },
      unit: {
        type: String,
        enum: ["hours", "days", "weeks", "months"],
        required: true,
      },
    },

    bodyLocation: { type: String, trim: true }, // e.g. "chest", "lower back"
    notes: { type: String, trim: true, maxlength: 500 },
  },
  { _id: false }
);

// Sub-schema for the AI analysis result
const aiAnalysisSchema = new mongoose.Schema(
  {
    possibleConditions: [
      {
        condition: { type: String, trim: true },
        confidenceScore: { type: Number, min: 0, max: 100 }, // percentage
        description: { type: String, trim: true },
      },
    ],

    urgencyLevel: {
      type: String,
      enum: ["low", "medium", "high", "emergency"],
      default: "low",
    },

    recommendedSpecialization: { type: String, trim: true },

    generalAdvice: { type: String, trim: true },

    analyzedAt: { type: Date, default: Date.now },

    modelVersion: { type: String, trim: true }, // Track which AI model version was used
  },
  { _id: false }
);

const symptomHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },

    // The list of symptoms the user reported
    symptoms: {
      type: [symptomEntrySchema],
      validate: {
        validator: (arr) => arr.length > 0,
        message: "At least one symptom must be recorded",
      },
    },

    // Overall severity assessed across all symptoms
    overallSeverity: {
      type: String,
      enum: ["mild", "moderate", "severe", "critical"],
    },

    // Additional context provided by the user
    additionalContext: {
      recentTravel: { type: Boolean, default: false },
      recentExposure: { type: String, trim: true },      // e.g. "sick contact"
      onsetType: {
        type: String,
        enum: ["sudden", "gradual"],
      },
      lifestyle: {
        smoker: { type: Boolean },
        alcoholUse: { type: Boolean },
        exerciseFrequency: {
          type: String,
          enum: ["none", "light", "moderate", "intense"],
        },
      },
      freeTextNote: { type: String, trim: true, maxlength: 1000 },
    },

    // AI analysis result
    aiAnalysis: aiAnalysisSchema,

    // Whether this has been linked to a consultation
    linkedConsultation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Consultation",
      default: null,
    },

    // Status of this symptom check session
    status: {
      type: String,
      enum: ["pending_analysis", "analyzed", "consultation_requested", "closed"],
      default: "pending_analysis",
    },

    // Date when the user actually experienced the symptoms (can differ from createdAt)
    symptomOnsetDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ──────────────────────────────────────────────
// Virtuals
// ──────────────────────────────────────────────

symptomHistorySchema.virtual("symptomCount").get(function () {
  return this.symptoms ? this.symptoms.length : 0;
});

symptomHistorySchema.virtual("hasAiAnalysis").get(function () {
  return !!(this.aiAnalysis && this.aiAnalysis.analyzedAt);
});

// ──────────────────────────────────────────────
// Indexes
// ──────────────────────────────────────────────

symptomHistorySchema.index({ user: 1, createdAt: -1 });
symptomHistorySchema.index({ status: 1 });
symptomHistorySchema.index({ "aiAnalysis.urgencyLevel": 1 });

const SymptomHistory = mongoose.model("SymptomHistory", symptomHistorySchema);
export default SymptomHistory;
