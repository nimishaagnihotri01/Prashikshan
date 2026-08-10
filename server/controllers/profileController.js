import StudentProfile from "../models/StudentProfile.js";
import { filePath } from "../middleware/uploadMiddleware.js";

const toArray = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof value === "string") {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }

  return [];
};

const emptyProfile = (user) => ({
  user: {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    verificationStatus: user.verificationStatus,
    institute: user.institute,
    verifiedBy: user.verifiedBy,
    verifiedAt: user.verifiedAt,
    verificationRemarks: user.verificationRemarks,
    rejectionReason: user.rejectionReason,
  },
  college: "",
  institute: "",
  department: "",
  semester: "",
  enrollmentNumber: "",
  skills: [],
  collegeIdCard: "",
  resume: "",
  resumeLink: "",
  portfolioLink: "",
  githubLink: "",
  linkedinLink: "",
  bio: "",
  verifiedByFaculty: null,
  verifiedCollege: "",
  verificationDate: null,
  verificationHistory: [],
});

// getMyProfile returns the logged-in student's profile, or a safe empty profile.
export const getMyProfile = async (req, res, next) => {
  try {
    if (req.user.role !== "STUDENT") {
      return res.status(403).json({
        success: false,
        message: "Only student users can access student profiles",
      });
    }

    const profile = await StudentProfile.findOne({ user: req.user._id })
      .populate({
        path: "user",
        select: "name email role institute verificationStatus verifiedBy verifiedAt verificationRemarks rejectionReason",
        populate: {
          path: "verifiedBy",
          select: "name email role",
        },
      })
      .populate("verifiedByFaculty", "name email role");

    return res.status(200).json({
      success: true,
      profile: profile || emptyProfile(req.user),
    });
  } catch (error) {
    return next(error);
  }
};

// updateMyProfile creates or updates the logged-in student's profile.
export const updateMyProfile = async (req, res, next) => {
  try {
    if (req.user.role !== "STUDENT") {
      return res.status(403).json({
        success: false,
        message: "Only student users can update student profiles",
      });
    }

    const existingProfile = await StudentProfile.findOne({ user: req.user._id });

    const profileData = {
      college: req.body.college || "",
      institute: req.body.institute || req.body.college || "",
      department: req.body.department || "",
      semester: req.body.semester || "",
      enrollmentNumber: req.body.enrollmentNumber || "",
      skills: toArray(req.body.skills),
      collegeIdCard:
        filePath(req.files?.collegeIdCard?.[0]) ||
        req.body.collegeIdCard ||
        existingProfile?.collegeIdCard ||
        "",
      resume:
        filePath(req.files?.resume?.[0]) ||
        req.body.resume ||
        existingProfile?.resume ||
        "",
      resumeLink: req.body.resumeLink || "",
      portfolioLink: req.body.portfolioLink || "",
      githubLink: req.body.githubLink || "",
      linkedinLink: req.body.linkedinLink || "",
      bio: req.body.bio || "",
    };

    req.user.institute = profileData.institute;
    await req.user.save();

    const profile = await StudentProfile.findOneAndUpdate(
      { user: req.user._id },
      { $set: profileData },
      { new: true, upsert: true, runValidators: true }
    )
      .populate({
        path: "user",
        select: "name email role institute verificationStatus verifiedBy verifiedAt verificationRemarks rejectionReason",
        populate: {
          path: "verifiedBy",
          select: "name email role",
        },
      })
      .populate("verifiedByFaculty", "name email role");

    return res.status(200).json({
      success: true,
      message: "Profile saved successfully",
      profile,
    });
  } catch (error) {
    return next(error);
  }
};
