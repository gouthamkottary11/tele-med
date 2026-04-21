import express from "express";
import { getAllUsers, getAllConsultations, addDoctor, deleteDoctor } from "../controllers/adminController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require protection and admin role
router.use(protect);
router.use(authorizeRoles("admin"));

router.get("/users", getAllUsers);
router.get("/consultations", getAllConsultations);
router.post("/doctors", addDoctor);
router.delete("/doctors/:id", deleteDoctor);

export default router;
