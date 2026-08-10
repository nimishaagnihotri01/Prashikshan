import express from "express";
import {
  createApplication,
  downloadCompletionReport,
  getMyApplications,
  updateApplicationStatus,
} from "../controllers/applicationController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Student-only route for applying to an internship.
router.post("/", protect, authorize("STUDENT"), createApplication);

// Student-only route for viewing the logged-in student's applications.
router.get("/my", protect, authorize("STUDENT"), getMyApplications);

router.patch("/:id/status", protect, authorize("COMPANY"), updateApplicationStatus);
router.get("/:id/report/download", protect, downloadCompletionReport);

export default router;
