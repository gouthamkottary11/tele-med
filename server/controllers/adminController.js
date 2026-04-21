import User from "../models/User.js";
import Doctor from "../models/Doctor.js";
import Consultation from "../models/Consultation.js";

/**
 * @desc    Get all users (patients)
 * @route   GET /api/admin/users
 * @access  Private (Admin)
 */
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch {
    res.status(500).json({ success: false, message: "Error fetching users" });
  }
};

/**
 * @desc    Get all consultations
 * @route   GET /api/admin/consultations
 * @access  Private (Admin)
 */
export const getAllConsultations = async (req, res) => {
  try {
    const consultations = await Consultation.find()
      .populate("user", "name email")
      .populate("doctor", "name specialization")
      .sort({ scheduledAt: -1 });
    res.status(200).json({ success: true, count: consultations.length, data: consultations });
  } catch {
    res.status(500).json({ success: false, message: "Error fetching consultations" });
  }
};

/**
 * @desc    Add a new doctor
 * @route   POST /api/admin/doctors
 * @access  Private (Admin)
 */
export const addDoctor = async (req, res) => {
  try {
    const { name, email, password, specialization, experienceYears, consultationFee, licenseNumber } = req.body;

    const doctorExists = await Doctor.findOne({ email });
    if (doctorExists) {
      return res.status(400).json({ success: false, message: "Doctor already exists with this email" });
    }

    const doctor = await Doctor.create({
      name,
      email,
      password,
      specialization,
      experienceYears,
      consultationFee,
      licenseNumber,
      isVerified: true, // Admins create verified doctors
    });

    res.status(201).json({ success: true, data: doctor });
  } catch (error) {
    console.error("Add doctor error:", error);
    res.status(500).json({ success: false, message: error.message || "Error adding doctor" });
  }
};

/**
 * @desc    Delete a doctor
 * @route   DELETE /api/admin/doctors/:id
 * @access  Private (Admin)
 */
export const deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: "Doctor not found" });
    }
    res.status(200).json({ success: true, message: "Doctor deleted successfully" });
  } catch {
    res.status(500).json({ success: false, message: "Error deleting doctor" });
  }
};
