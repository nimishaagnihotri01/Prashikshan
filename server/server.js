import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import companyRoutes from "./routes/companyRoutes.js";
import facultyRoutes from "./routes/facultyRoutes.js";
import internshipRoutes from "./routes/internshipRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";

// Load environment variables from server/.env before using them.
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const allowedOrigins = (
  process.env.CLIENT_ORIGIN ||
  "http://localhost:5173,http://localhost:5174,http://localhost:5175,http://127.0.0.1:5173,http://127.0.0.1:5174,http://127.0.0.1:5175"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Connect to MongoDB Atlas. The app can still start if the URI is not configured.
connectDB();

// Allow the React frontend to communicate with this API.
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// Parse incoming JSON request bodies.
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// Test route used to confirm the API server is running.
app.get("/", (req, res) => {
  res.status(200).json({ message: "Prashikshan API Running" });
});

// Authentication routes for register, login, and current user.
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);

// Internship and application routes for Phase 3.
app.use("/api/internships", internshipRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/company", companyRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/faculty", facultyRoutes);
app.use("/api/notifications", notificationRoutes);

// Handle unknown API routes with a clear response.
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
});

// Central error handler for future controllers and routes.
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || "Server Error",
  });
});

app.listen(PORT, () => {
  console.log(`Prashikshan API running on port ${PORT}`);
});
