import express from "express";
import {
  getCurrentUser,
  loginUser,
  registerUser,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route for creating a new user account.
router.post("/register", registerUser);

// Public route for logging in and receiving a JWT.
router.post("/login", loginUser);

// Protected route for reading the currently logged-in user.
router.get("/me", protect, getCurrentUser);

export default router;
