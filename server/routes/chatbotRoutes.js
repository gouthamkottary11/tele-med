import express from "express";
import { chatWithSymptomContext } from "../controllers/chatbotController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Only patients can use the symptom chatbot
router.post("/", protect, authorizeRoles("patient"), chatWithSymptomContext);

export default router;
