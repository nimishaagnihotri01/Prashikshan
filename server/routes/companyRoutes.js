import express from "express";
import { getCompanyApplicants } from "../controllers/applicationController.js";
import { getCompanyInternships } from "../controllers/internshipController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Company-only route for viewing applicants to the company's internships.
router.get("/internships", protect, authorize("COMPANY"), getCompanyInternships);
router.get("/applicants", protect, authorize("COMPANY"), getCompanyApplicants);

export default router;
