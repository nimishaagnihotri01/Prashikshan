import mongoose from "mongoose";

const facultyProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  facultyName: {
    type: String,
    required: [true, "Faculty name is required"],
    trim: true,
  },
  college: {
    type: String,
    required: [true, "College is required"],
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
  employeeId: {
    type: String,
    required: [true, "Employee ID is required"],
    trim: true,
  },
  officialEmail: {
    type: String,
    default: "",
    lowercase: true,
    trim: true,
  },
  facultyIdCard: {
    type: String,
    default: "",
    trim: true,
  },
  appointmentLetter: {
    type: String,
    default: "",
    trim: true,
  },
  documents: {
    type: [String],
    default: [],
  },
  moreInfoRequested: {
    type: Boolean,
    default: false,
  },
  moreInfoMessage: {
    type: String,
    default: "",
    trim: true,
  },
});

facultyProfileSchema.index({ institute: 1, college: 1 });
facultyProfileSchema.index({ college: 1, department: 1 });

const FacultyProfile = mongoose.model("FacultyProfile", facultyProfileSchema);

export default FacultyProfile;
