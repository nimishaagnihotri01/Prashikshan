import express from "express";
import {
  createInternship,
  getInternshipById,
  getInternships,
} from "../controllers/internshipController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Company-only route for creating internships.
router.post("/", protect, authorize("COMPANY"), createInternship);

// Public route for browsing all internships.
router.get("/", getInternships);

// Public route for viewing one internship in detail.
router.get("/:id", getInternshipById);

export default router;
