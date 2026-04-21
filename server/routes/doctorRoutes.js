import express from "express";
import { getDoctors, getDoctorById } from "../controllers/doctorController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All doctor routes are protected (must be logged in)
router.use(protect);

router.get("/", getDoctors);
router.get("/:id", getDoctorById);

export default router;
