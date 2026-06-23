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
  skills: {
    type: [String],
    default: [],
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
});

const StudentProfile = mongoose.model("StudentProfile", studentProfileSchema);

export default StudentProfile;
