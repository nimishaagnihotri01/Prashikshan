import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User, { USER_ROLES } from "../models/User.js";
import CompanyProfile from "../models/CompanyProfile.js";
import FacultyProfile from "../models/FacultyProfile.js";
import StudentProfile from "../models/StudentProfile.js";
import { filePath } from "../middleware/uploadMiddleware.js";

// generateToken creates a signed JWT containing the user's MongoDB id.
const generateToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing from environment variables");
  }

  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    }
  );
};

// registerUser validates input, hashes the password, and saves a new user.
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password, and role are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    if (!USER_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role selected",
      });
    }

    if (role === "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Admin accounts are created manually by the platform owner",
      });
    }

    if (role === "COMPANY") {
      const requiredCompanyFields = [
        "companyName",
        "industry",
        "website",
        "linkedinPage",
        "officialEmail",
        "hrContactName",
        "hrContactNumber",
        "address",
        "gstNumber",
        "cinNumber",
      ];
      const missingField = requiredCompanyFields.find((field) => !req.body[field]);

      if (missingField) {
        return res.status(400).json({
          success: false,
          message: "Company name, industry, website, LinkedIn page, official email, HR contact, phone, address, GST number, and CIN number are required",
        });
      }

      if (!req.files?.registrationCertificate?.[0]) {
        return res.status(400).json({
          success: false,
          message: "Company registration certificate is required",
        });
      }
    }

    if (role === "FACULTY") {
      const requiredFacultyFields = ["college", "department", "employeeId", "officialEmail"];
      const missingField = requiredFacultyFields.find((field) => !req.body[field]);

      if (missingField) {
        return res.status(400).json({
          success: false,
          message: "College, department, employee ID, and official college email are required",
        });
      }

      if (!req.files?.facultyIdCard?.[0] || !req.files?.appointmentLetter?.[0]) {
        return res.status(400).json({
          success: false,
          message: "Faculty ID card and appointment letter are required",
        });
      }
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const institute = req.body.institute || req.body.college || "";

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role,
      institute: ["STUDENT", "FACULTY"].includes(role) ? institute : "",
      verificationStatus: role === "ADMIN" ? "VERIFIED" : "PENDING",
    });

    if (role === "COMPANY") {
      await CompanyProfile.create({
        user: user._id,
        companyName: req.body.companyName || name,
        industry: req.body.industry || "",
        website: req.body.website || "",
        linkedinPage: req.body.linkedinPage || "",
        officialEmail: req.body.officialEmail || normalizedEmail,
        hrContactName: req.body.hrContactName || "",
        hrContactNumber: req.body.hrContactNumber || "",
        address: req.body.address || "",
        gstNumber: req.body.gstNumber || "",
        cinNumber: req.body.cinNumber || "",
        registrationCertificate: filePath(req.files?.registrationCertificate?.[0]),
        companyLogo: filePath(req.files?.companyLogo?.[0]),
        documents: [
          filePath(req.files?.registrationCertificate?.[0]),
          filePath(req.files?.companyLogo?.[0]),
        ].filter(Boolean),
      });
    }

    if (role === "FACULTY") {
      await FacultyProfile.create({
        user: user._id,
        facultyName: name.trim(),
        college: req.body.college || "",
        institute,
        department: req.body.department || "",
        employeeId: req.body.employeeId || "",
        officialEmail: req.body.officialEmail || normalizedEmail,
        facultyIdCard: filePath(req.files?.facultyIdCard?.[0]),
        appointmentLetter: filePath(req.files?.appointmentLetter?.[0]),
        documents: [
          filePath(req.files?.facultyIdCard?.[0]),
          filePath(req.files?.appointmentLetter?.[0]),
        ].filter(Boolean),
      });
    }

    if (role === "STUDENT") {
      await StudentProfile.create({
        user: user._id,
        college: req.body.college || "",
        institute,
        department: req.body.department || "",
        semester: req.body.semester || "",
        enrollmentNumber: req.body.enrollmentNumber || "",
        skills: toArray(req.body.skills),
        collegeIdCard: filePath(req.files?.collegeIdCard?.[0]),
        resume: filePath(req.files?.resume?.[0]),
        resumeLink: req.body.resumeLink || "",
        portfolioLink: req.body.portfolioLink || req.body.portfolio || "",
        githubLink: req.body.githubLink || req.body.github || "",
        linkedinLink: req.body.linkedinLink || req.body.linkedin || "",
      });
    }

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
    });
  } catch (error) {
    return next(error);
  }
};

// loginUser verifies credentials and returns a JWT plus safe user details.
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
      "+password"
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (user.verificationStatus === "SUSPENDED") {
      return res.status(403).json({
        success: false,
        message: "Your account is currently suspended. Please contact the platform administrator.",
      });
    }

    if (user.role === "COMPANY" && user.verificationStatus !== "VERIFIED") {
      return res.status(403).json({
        success: false,
        message:
          user.verificationStatus === "REJECTED"
            ? "Your organization verification request was rejected by the platform administrator."
            : "Your organization is currently under verification by the platform administrator.",
      });
    }

    if (user.role === "FACULTY" && user.verificationStatus !== "VERIFIED") {
      return res.status(403).json({
        success: false,
        message:
          user.verificationStatus === "REJECTED"
            ? "Your faculty verification request was rejected by a company verifier."
            : "Your faculty account is awaiting company verification.",
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        institute: user.institute,
        verificationStatus: user.verificationStatus,
        verifiedBy: user.verifiedBy,
        verifiedAt: user.verifiedAt,
        verificationRemarks: user.verificationRemarks,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return next(error);
  }
};

const toArray = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof value === "string") {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }

  return [];
};

// getCurrentUser returns the authenticated user attached by authMiddleware.
export const getCurrentUser = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
};
