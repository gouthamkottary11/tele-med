import Doctor from "../models/Doctor.js";

/**
 * @desc    Get all verified doctors with optional filters
 * @route   GET /api/doctors
 * @access  Private
 */
export const getDoctors = async (req, res) => {
  try {
    const { specialization, city, search } = req.query;
    
    // Base filter: only verified and active doctors
    let query = { isVerified: true, isActive: true };

    if (specialization) {
      query.specialization = { $regex: specialization, $options: "i" };
    }

    if (city) {
      query["clinicDetails.address.city"] = { $regex: city, $options: "i" };
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { specialization: { $regex: search, $options: "i" } },
        { "clinicDetails.name": { $regex: search, $options: "i" } },
      ];
    }

    const doctors = await Doctor.find(query)
      .select("-password")
      .sort({ "rating.average": -1 });

    res.status(200).json({
      success: true,
      count: doctors.length,
      data: doctors,
    });
  } catch (error) {
    console.error("Get doctors error:", error);
    res.status(500).json({ success: false, message: "Server error fetching doctors" });
  }
};

/**
 * @desc    Get single doctor details
 * @route   GET /api/doctors/:id
 * @access  Private
 */
export const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).select("-password");
    
    if (!doctor) {
      return res.status(404).json({ success: false, message: "Doctor not found" });
    }

    res.status(200).json({
      success: true,
      data: doctor,
    });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};
