import express from "express";
import { getMyProfile, updateMyProfile } from "../controllers/profileController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Student profile routes for viewing and saving the logged-in student's profile.
router.get("/me", protect, authorize("STUDENT"), getMyProfile);
router.put("/me", protect, authorize("STUDENT"), updateMyProfile);

export default router;
