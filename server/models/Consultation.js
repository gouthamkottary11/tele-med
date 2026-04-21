import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const prescriptionItemSchema = new mongoose.Schema(
  {
    medicineName: { type: String, trim: true, required: true },
    dosage: { type: String, trim: true },         // e.g. "500mg"
    frequency: { type: String, trim: true },       // e.g. "twice daily"
    duration: { type: String, trim: true },        // e.g. "7 days"
    instructions: { type: String, trim: true },    // e.g. "take after meals"
  },
  { _id: false }
);

const consultationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },

    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: [true, "Doctor reference is required"],
    },

    // The symptom session that prompted this consultation
    symptomHistory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SymptomHistory",
      default: null,
    },

    // Type of consultation
    type: {
      type: String,
      enum: ["video", "audio", "chat", "in_person"],
      required: [true, "Consultation type is required"],
      default: "video",
    },

    // Scheduling
    scheduledAt: {
      type: Date,
      required: [true, "Scheduled date and time is required"],
    },

    durationMinutes: {
      type: Number,
      default: 30,
      min: 10,
      max: 120,
    },

    // Lifecycle status
    status: {
      type: String,
      enum: [
        "pending",       // Awaiting doctor confirmation
        "confirmed",     // Doctor accepted
        "in_progress",   // Session is live
        "completed",     // Session ended successfully
        "cancelled",     // Cancelled by user or doctor
        "no_show",       // User didn't show up
        "rescheduled",   // Moved to a new time
      ],
      default: "pending",
    },

    cancellationReason: {
      cancelledBy: {
        type: String,
        enum: ["user", "doctor", "system"],
      },
      reason: { type: String, trim: true, maxlength: 500 },
      cancelledAt: { type: Date },
    },

    // When both parties actually joined (for tracking)
    startedAt: { type: Date, default: null },
    endedAt: { type: Date, default: null },

    // Doctor notes & prescription
    doctorNotes: {
      chiefComplaint: { type: String, trim: true },
      clinicalFindings: { type: String, trim: true },
      diagnosis: { type: String, trim: true },
      advice: { type: String, trim: true, maxlength: 2000 },
      followUpRequired: { type: Boolean, default: false },
      followUpDate: { type: Date, default: null },
    },

    prescription: {
      medicines: [prescriptionItemSchema],
      labTests: [{ type: String, trim: true }],      // e.g. ["CBC", "Blood Sugar"]
      issuedAt: { type: Date, default: null },
    },

    // Post-consultation feedback from user
    review: reviewSchema,

    // Payment info
    payment: {
      amount: { type: Number },
      currency: { type: String, default: "INR" },
      status: {
        type: String,
        enum: ["pending", "paid", "failed", "refunded"],
        default: "pending",
      },
      transactionId: { type: String, trim: true },
      paidAt: { type: Date },
    },

    // Meeting link for video/audio
    meetingLink: { type: String, trim: true },
    meetingId: { type: String, trim: true },

    // Rescheduling history (in case it's been rescheduled)
    rescheduledFrom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Consultation",
      default: null,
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

consultationSchema.virtual("actualDurationMinutes").get(function () {
  if (!this.startedAt || !this.endedAt) return null;
  return Math.round((new Date(this.endedAt) - new Date(this.startedAt)) / 60000);
});

consultationSchema.virtual("isUpcoming").get(function () {
  return (
    ["pending", "confirmed"].includes(this.status) &&
    new Date(this.scheduledAt) > new Date()
  );
});

// ──────────────────────────────────────────────
// Middleware
// ──────────────────────────────────────────────

// When a review is submitted, also update the doctor's aggregate rating
consultationSchema.post("save", async function (doc) {
  if (doc.review && doc.review.rating) {
    const Doctor = mongoose.model("Doctor");
    const doctor = await Doctor.findById(doc.doctor);
    if (doctor) {
      doctor.updateRating(doc.review.rating);
      await doctor.save();
    }
  }
});

// ──────────────────────────────────────────────
// Indexes
// ──────────────────────────────────────────────

consultationSchema.index({ user: 1, status: 1 });
consultationSchema.index({ doctor: 1, status: 1 });
consultationSchema.index({ scheduledAt: 1 });
consultationSchema.index({ status: 1, scheduledAt: 1 });

const Consultation = mongoose.model("Consultation", consultationSchema);
export default Consultation;
