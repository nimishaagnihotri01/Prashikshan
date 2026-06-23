import StudentProfile from "../models/StudentProfile.js";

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
  },
  college: "",
  department: "",
  semester: "",
  skills: [],
  resumeLink: "",
  portfolioLink: "",
  githubLink: "",
  linkedinLink: "",
  bio: "",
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

    const profile = await StudentProfile.findOne({ user: req.user._id }).populate(
      "user",
      "name email role"
    );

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

    const profileData = {
      college: req.body.college || "",
      department: req.body.department || "",
      semester: req.body.semester || "",
      skills: toArray(req.body.skills),
      resumeLink: req.body.resumeLink || "",
      portfolioLink: req.body.portfolioLink || "",
      githubLink: req.body.githubLink || "",
      linkedinLink: req.body.linkedinLink || "",
      bio: req.body.bio || "",
    };

    const profile = await StudentProfile.findOneAndUpdate(
      { user: req.user._id },
      { $set: profileData },
      { new: true, upsert: true, runValidators: true }
    ).populate("user", "name email role");

    return res.status(200).json({
      success: true,
      message: "Profile saved successfully",
      profile,
    });
  } catch (error) {
    return next(error);
  }
};
