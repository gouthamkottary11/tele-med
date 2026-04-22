import User from "../models/User.js";
import Doctor from "../models/Doctor.js";
import generateToken from "../utils/generateToken.js";

// ─────────────────────────────────────────────────────────────
// Helper – strip sensitive fields before sending response
// ─────────────────────────────────────────────────────────────
const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isEmailVerified: user.isEmailVerified,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

const sanitizeDoctor = (doctor) => ({
  _id: doctor._id,
  name: doctor.name,
  email: doctor.email,
  role: doctor.role,
  specialization: doctor.specialization,
  isVerified: doctor.isVerified,
  isEmailVerified: doctor.isEmailVerified,
  isActive: doctor.isActive,
  createdAt: doctor.createdAt,
});

const isDatabaseUnavailable = (error) =>
  error.name === "MongoServerSelectionError" ||
  error.name === "MongoNetworkError" ||
  error?.cause?.name === "MongoNetworkError";

const sendDatabaseUnavailable = (res) =>
  res.status(503).json({
    success: false,
    message:
      "Database unavailable. Please check your MongoDB connection and try again.",
  });

// ─────────────────────────────────────────────────────────────
// @desc    Register a new patient OR doctor
// @route   POST /api/auth/register
// @access  Public
// ─────────────────────────────────────────────────────────────
export const register = async (req, res) => {
  try {
    const { name, email, password, role = "patient", ...rest } = req.body;

    // ── Basic field validation ──
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required",
      });
    }

    // ── DOCTOR registration ──
    if (role === "doctor") {
      const { specialization, licenseNumber, experienceYears, consultationFee } = rest;

      if (!specialization || !licenseNumber || !experienceYears || !consultationFee) {
        return res.status(400).json({
          success: false,
          message:
            "Doctors must provide specialization, licenseNumber, experienceYears, and consultationFee",
        });
      }

      const doctorExists = await Doctor.findOne({ email });
      if (doctorExists) {
        return res
          .status(409)
          .json({ success: false, message: "A doctor account with this email already exists" });
      }

      const doctor = await Doctor.create({ name, email, password, role: "doctor", ...rest });
      const token = generateToken(doctor._id, doctor.role);

      return res.status(201).json({
        success: true,
        message:
          "Doctor registered successfully. Your account is pending admin verification before you can accept consultations.",
        data: sanitizeDoctor(doctor),
        token,
      });
    }

    // ── PATIENT registration ──
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res
        .status(409)
        .json({ success: false, message: "An account with this email already exists" });
    }

    const user = await User.create({ name, email, password, role: "patient", ...rest });
    const token = generateToken(user._id, user.role);

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: sanitizeUser(user),
      token,
    });
  } catch (error) {
    // Mongoose validation errors → readable list
    if (isDatabaseUnavailable(error)) {
      return sendDatabaseUnavailable(res);
    }

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(". ") });
    }
    // Duplicate key (email unique index)
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ success: false, message: "An account with this email already exists" });
    }
    console.error("Register error name:", error.name);
    console.error("Register error message:", error.message);
    res.status(500).json({ success: false, message: "Server error — please try again", detail: error.message });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Login a patient OR doctor
// @route   POST /api/auth/login
// @access  Public
// ─────────────────────────────────────────────────────────────
export const login = async (req, res) => {
  try {
    const { email, password, role = "patient" } = req.body;
    const allowedRoles = ["patient", "doctor", "admin"];

    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be patient, doctor, or admin",
      });
    }

    // ── DOCTOR login ──
    if (role === "doctor") {
      const doctor = await Doctor.findOne({ email }).select("+password");

      if (!doctor || !(await doctor.comparePassword(password))) {
        return res
          .status(401)
          .json({ success: false, message: "Invalid email or password" });
      }

      if (!doctor.isActive) {
        return res
          .status(403)
          .json({ success: false, message: "Your account has been deactivated. Contact support." });
      }

      // Update lastLogin without triggering full validation
      doctor.lastLogin = new Date();
      await doctor.save({ validateBeforeSave: false });

      const token = generateToken(doctor._id, doctor.role);

      return res.status(200).json({
        success: true,
        message: "Login successful",
        data: sanitizeDoctor(doctor),
        token,
      });
    }

    // ── PATIENT / ADMIN login ──
    // Query by email only, then verify the user's actual role matches
    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    // If user is trying to login with a different role than their account, deny
    if (user.role !== role) {
      return res
        .status(403)
        .json({ 
          success: false, 
          message: `Your account is registered as a ${user.role}. Please select the correct role.`,
          actualRole: user.role 
        });
    }

    if (!user.isActive) {
      return res
        .status(403)
        .json({ success: false, message: "Your account has been deactivated. Contact support." });
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = generateToken(user._id, user.role);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: sanitizeUser(user),
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    if (isDatabaseUnavailable(error)) {
      return sendDatabaseUnavailable(res);
    }

    res.status(500).json({ success: false, message: "Server error - please try again" });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Get current logged-in user/doctor profile
// @route   GET /api/auth/me
// @access  Private (requires Bearer token)
// ─────────────────────────────────────────────────────────────
export const getMe = async (req, res) => {
  const user = req.user;
  res.status(200).json({
    success: true,
    data: user,
  });
};

// ─────────────────────────────────────────────────────────────
// @desc    Logout (client-side token discard; server acknowledges)
// @route   POST /api/auth/logout
// @access  Private
// ─────────────────────────────────────────────────────────────
export const logout = async (req, res) => {
  // JWT is stateless — actual invalidation is handled client-side.
  // For a production app, consider a token blacklist (Redis).
  res.status(200).json({ success: true, message: "Logged out successfully" });
};
