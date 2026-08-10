import mongoose from "mongoose";

// Internship schema stores opportunities created by company users.
const internshipSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Title is required"],
    trim: true,
  },
  company: {
    type: String,
    required: [true, "Company name is required"],
    trim: true,
  },
  description: {
    type: String,
    required: [true, "Description is required"],
    trim: true,
  },
  location: {
    type: String,
    required: [true, "Location is required"],
    trim: true,
  },
  stipend: {
    type: String,
    required: [true, "Stipend is required"],
    trim: true,
  },
  duration: {
    type: String,
    required: [true, "Duration is required"],
    trim: true,
  },
  skillsRequired: {
    type: [String],
    default: [],
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

internshipSchema.index({ createdBy: 1, createdAt: -1 });
internshipSchema.index({ createdAt: -1 });

const Internship = mongoose.model("Internship", internshipSchema);

export default Internship;
