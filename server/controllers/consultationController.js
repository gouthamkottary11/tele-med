import Consultation from "../models/Consultation.js";
import Doctor from "../models/Doctor.js";

/**
 * @desc    Book a new consultation
 * @route   POST /api/consultations
 * @access  Private (Patient)
 */
export const bookConsultation = async (req, res) => {
  try {
    const { doctorId, symptomHistoryId, type, scheduledAt, amount } = req.body;

    if (!doctorId || !scheduledAt) {
      return res.status(400).json({ success: false, message: "Doctor and schedule time are required" });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ success: false, message: "Doctor not found" });
    }

    // Generate Jitsi Link: https://meet.jit.si/doctorname-userid-timestamp
    // We add a timestamp to make it unique per session
    const timestamp = Date.now();
    const roomName = `${doctor.name.replace(/\s+/g, '-').toLowerCase()}-${req.user._id}-${timestamp}`;
    const meetingLink = `https://meet.jit.si/${roomName}`;

    const consultation = await Consultation.create({
      user: req.user._id,
      doctor: doctorId,
      symptomHistory: symptomHistoryId || null,
      type: type || "video",
      scheduledAt,
      meetingLink,
      payment: {
        amount: amount || doctor.consultationFee,
        status: "pending" // In real app, this would be "paid" after gateway success
      }
    });

    res.status(201).json({
      success: true,
      data: consultation
    });
  } catch (error) {
    console.error("Booking error:", error);
    res.status(500).json({ success: false, message: "Server error during booking" });
  }
};

/**
 * @desc    Get all consultations for the logged-in user
 * @route   GET /api/consultations
 * @access  Private
 */
export const getMyConsultations = async (req, res) => {
  try {
    const query = req.user.role === "doctor" ? { doctor: req.user._id } : { user: req.user._id };
    
    const consultations = await Consultation.find(query)
      .populate("doctor", "name specialization profilePicture")
      .populate("user", "name email")
      .sort({ scheduledAt: -1 });

    res.status(200).json({
      success: true,
      data: consultations
    });
  } catch {
    res.status(500).json({ success: false, message: "Error fetching consultations" });
  }
};

/**
 * @desc    Update consultation status (Accept/Cancel)
 * @route   PATCH /api/consultations/:id
 * @access  Private
 */
export const updateConsultationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const consultation = await Consultation.findById(req.params.id);

    if (!consultation) {
      return res.status(404).json({ success: false, message: "Consultation not found" });
    }

    // Role-based logic to allow certain status updates
    consultation.status = status;
    await consultation.save();

    res.status(200).json({
      success: true,
      data: consultation
    });
  } catch {
    res.status(500).json({ success: false, message: "Error updating status" });
  }
};
