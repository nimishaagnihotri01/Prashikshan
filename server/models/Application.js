import mongoose from "mongoose";

// These are the allowed states for an internship application.
export const APPLICATION_STATUSES = [
  "PENDING",
  "SHORTLISTED",
  "REJECTED",
  "SELECTED",
];

// Application schema connects one student to one internship.
const applicationSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  internship: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Internship",
    required: true,
  },
  status: {
    type: String,
    enum: APPLICATION_STATUSES,
    default: "PENDING",
  },
  appliedAt: {
    type: Date,
    default: Date.now,
  },
});

// A student should not be able to apply to the same internship twice.
applicationSchema.index({ student: 1, internship: 1 }, { unique: true });

const Application = mongoose.model("Application", applicationSchema);

export default Application;
