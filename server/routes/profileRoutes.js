import express from "express";
import { getMyProfile, updateMyProfile } from "../controllers/profileController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Student profile routes for viewing and saving the logged-in student's profile.
router.get("/me", protect, authorize("STUDENT"), getMyProfile);
router.put(
  "/me",
  protect,
  authorize("STUDENT"),
  upload.fields([
    { name: "collegeIdCard", maxCount: 1 },
    { name: "resume", maxCount: 1 },
  ]),
  updateMyProfile
);

export default router;
