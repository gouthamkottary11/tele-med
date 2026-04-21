import express from "express";
import { analyzeSymptoms, getMyHistory } from "../controllers/symptomController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Only patients can analyze symptoms and see their own history
router.post("/analyze", protect, authorizeRoles("patient"), analyzeSymptoms);
router.get("/history", protect, authorizeRoles("patient"), getMyHistory);

export default router;
