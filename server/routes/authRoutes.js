import express from "express";
import {
  getCurrentUser,
  loginUser,
  registerUser,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Public route for creating a new user account.
router.post(
  "/register",
  upload.fields([
    { name: "registrationCertificate", maxCount: 1 },
    { name: "companyLogo", maxCount: 1 },
    { name: "facultyIdCard", maxCount: 1 },
    { name: "appointmentLetter", maxCount: 1 },
    { name: "collegeIdCard", maxCount: 1 },
    { name: "resume", maxCount: 1 },
  ]),
  registerUser
);

// Public route for logging in and receiving a JWT.
router.post("/login", loginUser);

// Protected route for reading the currently logged-in user.
router.get("/me", protect, getCurrentUser);

export default router;
