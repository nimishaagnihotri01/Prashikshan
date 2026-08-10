import express from "express";
import { getCompanyApplicants } from "../controllers/applicationController.js";
import {
  getFacultyVerificationQueueForCompany,
  updateFacultyVerificationByCompany,
} from "../controllers/companyController.js";
import { getCompanyInternships } from "../controllers/internshipController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Company-only route for viewing applicants to the company's internships.
router.get("/internships", protect, authorize("COMPANY"), getCompanyInternships);
router.get("/applicants", protect, authorize("COMPANY"), getCompanyApplicants);
router.get("/verification/faculty", protect, authorize("COMPANY"), getFacultyVerificationQueueForCompany);
router.patch(
  "/verification/faculty/:facultyId",
  protect,
  authorize("COMPANY"),
  updateFacultyVerificationByCompany
);

export default router;
