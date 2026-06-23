import mongoose from "mongoose";

// These roles define the user types allowed in the platform.
export const USER_ROLES = ["STUDENT", "FACULTY", "COMPANY", "ADMIN"];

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
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const User = mongoose.model("User", userSchema);

export default User;
