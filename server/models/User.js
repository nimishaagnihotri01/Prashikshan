import mongoose from "mongoose";

// These roles define the user types allowed in the platform.
export const USER_ROLES = ["STUDENT", "FACULTY", "COMPANY", "ADMIN"];
export const VERIFICATION_STATUSES = ["PENDING", "VERIFIED", "REJECTED", "SUSPENDED"];

// User schema stores authentication details and the user's platform role.
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name is required"],
    trim: true,
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: [true, "Password is required"],
    minlength: [6, "Password must be at least 6 characters"],
    select: false,
  },
  role: {
    type: String,
    required: [true, "Role is required"],
    enum: USER_ROLES,
  },
  institute: {
    type: String,
    default: "",
    trim: true,
  },
  verificationStatus: {
    type: String,
    enum: VERIFICATION_STATUSES,
    default: "PENDING",
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
  verifiedAt: {
    type: Date,
    default: null,
  },
  verificationRemarks: {
    type: String,
    default: "",
    trim: true,
  },
  rejectionReason: {
    type: String,
    default: "",
    trim: true,
  },
  suspensionReason: {
    type: String,
    default: "",
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

userSchema.index({ role: 1, verificationStatus: 1, createdAt: -1 });
userSchema.index({ verificationStatus: 1, createdAt: -1 });

const User = mongoose.model("User", userSchema);

export default User;
