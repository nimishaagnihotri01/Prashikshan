import express from "express";
import {
  getFacultyApplications,
  getFacultyStudents,
} from "../controllers/facultyController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Faculty-only routes for student and application oversight.
router.get("/students", protect, authorize("FACULTY"), getFacultyStudents);
router.get("/applications", protect, authorize("FACULTY"), getFacultyApplications);

export default router;
