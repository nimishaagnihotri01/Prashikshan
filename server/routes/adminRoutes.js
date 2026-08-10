import express from "express";
import {
  getAdminStats,
  getAdminUsers,
  getVerificationQueue,
  updateUserVerification,
} from "../controllers/adminController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorize("ADMIN"));

router.get("/stats", getAdminStats);
router.get("/users", getAdminUsers);
router.get("/verification-queue", getVerificationQueue);
router.patch("/users/:id/verification", updateUserVerification);

export default router;
