import mongoose from "mongoose";

// StudentProfile stores academic and portfolio details for a STUDENT user.
const studentProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  college: {
    type: String,
    default: "",
    trim: true,
  },
  institute: {
    type: String,
    default: "",
    trim: true,
  },
  department: {
    type: String,
    default: "",
    trim: true,
  },
  semester: {
    type: String,
    default: "",
    trim: true,
  },
  enrollmentNumber: {
    type: String,
    default: "",
    trim: true,
  },
  skills: {
    type: [String],
    default: [],
  },
  collegeIdCard: {
    type: String,
    default: "",
    trim: true,
  },
  resume: {
    type: String,
    default: "",
    trim: true,
  },
  resumeLink: {
    type: String,
    default: "",
    trim: true,
  },
  portfolioLink: {
    type: String,
    default: "",
    trim: true,
  },
  githubLink: {
    type: String,
    default: "",
    trim: true,
  },
  linkedinLink: {
    type: String,
    default: "",
    trim: true,
  },
  bio: {
    type: String,
    default: "",
    trim: true,
  },
  verifiedByFaculty: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
  verifiedCollege: {
    type: String,
    default: "",
    trim: true,
  },
  verificationDate: {
    type: Date,
    default: null,
  },
  verificationHistory: [
    {
      status: {
        type: String,
        enum: ["PENDING", "VERIFIED", "REJECTED", "SUSPENDED"],
        required: true,
      },
      note: {
        type: String,
        default: "",
        trim: true,
      },
      changedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },
      changedAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
});

studentProfileSchema.index({ institute: 1, college: 1 });
studentProfileSchema.index({ college: 1, department: 1 });

const StudentProfile = mongoose.model("StudentProfile", studentProfileSchema);

export default StudentProfile;
