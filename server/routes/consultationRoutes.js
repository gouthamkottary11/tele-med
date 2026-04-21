import express from "express";
import { bookConsultation, getMyConsultations, updateConsultationStatus } from "../controllers/consultationController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/", bookConsultation);
router.get("/", getMyConsultations);
router.patch("/:id", updateConsultationStatus);

export default router;
