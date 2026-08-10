import express from "express";
import {
  getFacultyApplications,
  getFacultyProgress,
  getFacultyStudents,
  getStudentVerificationQueue,
  updateStudentVerification,
} from "../controllers/facultyController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Faculty-only routes for student and application oversight.
router.get("/students", protect, authorize("FACULTY"), getFacultyStudents);
router.get("/applications", protect, authorize("FACULTY"), getFacultyApplications);
router.get("/progress", protect, authorize("FACULTY"), getFacultyProgress);
router.get("/verification/students", protect, authorize("FACULTY"), getStudentVerificationQueue);
router.patch(
  "/verification/students/:studentId",
  protect,
  authorize("FACULTY"),
  updateStudentVerification
);

export default router;
