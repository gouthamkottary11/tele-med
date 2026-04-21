import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const availabilitySlotSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      required: true,
    },
    startTime: { type: String, required: true }, // e.g. "09:00"
    endTime: { type: String, required: true },   // e.g. "17:00"
    isAvailable: { type: Boolean, default: true },
  },
  { _id: false }
);

const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Doctor name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [100, "Name cannot exceed 100 characters"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
    },

    phone: {
      type: String,
      trim: true,
      match: [/^\+?[\d\s\-()]{7,15}$/, "Please enter a valid phone number"],
    },

    profilePicture: {
      type: String,
      default: null,
    },

    // Professional details
    specialization: {
      type: String,
      required: [true, "Specialization is required"],
      trim: true,
      // e.g. "General Physician", "Cardiologist", "Neurologist"
    },

    subSpecializations: [{ type: String, trim: true }],

    qualifications: [
      {
        degree: { type: String, required: true, trim: true }, // e.g. "MBBS"
        institution: { type: String, trim: true },
        year: { type: Number },
      },
    ],

    licenseNumber: {
      type: String,
      required: [true, "Medical license number is required"],
      unique: true,
      trim: true,
    },

    experienceYears: {
      type: Number,
      required: [true, "Years of experience is required"],
      min: [0, "Experience cannot be negative"],
    },

    languages: [{ type: String, trim: true }], // Languages spoken

    // Clinic / Hospital
    clinicDetails: {
      name: { type: String, trim: true },
      address: {
        street: { type: String, trim: true },
        city: { type: String, trim: true },
        state: { type: String, trim: true },
        country: { type: String, trim: true, default: "India" },
        pincode: { type: String, trim: true },
      },
    },

    consultationFee: {
      type: Number,
      required: [true, "Consultation fee is required"],
      min: [0, "Fee cannot be negative"],
    },

    availability: [availabilitySlotSchema],

    // Rating & Reviews
    rating: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      totalReviews: { type: Number, default: 0 },
    },

    // AI Symptom System specific
    treatedConditions: [{ type: String, trim: true }], // Conditions the doctor treats

    role: {
      type: String,
      enum: ["doctor", "admin"],
      default: "doctor",
    },

    isVerified: {
      type: Boolean,
      default: false, // Admin must verify the doctor
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    emailVerificationToken: { type: String, select: false },
    emailVerificationExpiry: { type: Date, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpiry: { type: Date, select: false },

    lastLogin: {
      type: Date,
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

doctorSchema.virtual("fullTitle").get(function () {
  return `Dr. ${this.name}`;
});

// ──────────────────────────────────────────────
// Middleware
// ──────────────────────────────────────────────

doctorSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

// ──────────────────────────────────────────────
// Instance Methods
// ──────────────────────────────────────────────

doctorSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

doctorSchema.methods.updateRating = function (newRating) {
  const total = this.rating.totalReviews;
  const current = this.rating.average;
  this.rating.average = (current * total + newRating) / (total + 1);
  this.rating.totalReviews = total + 1;
};

// ──────────────────────────────────────────────
// Indexes
// ──────────────────────────────────────────────

doctorSchema.index({ specialization: 1 });
doctorSchema.index({ "rating.average": -1 });
doctorSchema.index({ isVerified: 1, isActive: 1 });

const Doctor = mongoose.model("Doctor", doctorSchema);
export default Doctor;
