import mongoose from "mongoose";

// These are the allowed states for an internship application.
export const APPLICATION_STATUSES = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Interview Scheduled",
  "Interview Completed",
  "Selected",
  "Offer Sent",
  "Offer Accepted",
  "Internship Started",
  "Mid Evaluation",
  "Internship Completed",
  "Withdrawn",
  // Legacy statuses are kept so existing records remain valid.
  "PENDING",
  "SHORTLISTED",
  "REJECTED",
  "SELECTED",
  "Rejected",
];

export const ACTIVE_APPLICATION_STATUSES = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Interview Scheduled",
  "Interview Completed",
  "Selected",
  "Offer Sent",
  "Offer Accepted",
  "Internship Started",
  "Mid Evaluation",
  "Internship Completed",
  "Rejected",
  "Withdrawn",
];

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      required: true,
    },
    remarks: {
      type: String,
      default: "",
      trim: true,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const activitySchema = new mongoose.Schema(
  {
    event: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { _id: true }
);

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
    default: "Applied",
  },
  remarks: {
    type: String,
    default: "",
    trim: true,
  },
  statusHistory: {
    type: [statusHistorySchema],
    default: [],
  },
  activities: {
    type: [activitySchema],
    default: [],
  },
  interview: {
    scheduledAt: {
      type: Date,
      default: null,
    },
    mode: {
      type: String,
      default: "",
      trim: true,
    },
    meetingLink: {
      type: String,
      default: "",
      trim: true,
    },
  },
  internshipStartedAt: {
    type: Date,
    default: null,
  },
  internshipCompletedAt: {
    type: Date,
    default: null,
  },
  mentorEvaluation: {
    mentorName: {
      type: String,
      default: "",
      trim: true,
    },
    mentorEmail: {
      type: String,
      default: "",
      trim: true,
    },
    technicalSkills: {
      type: Number,
      min: 0,
      max: 10,
      default: null,
    },
    communication: {
      type: Number,
      min: 0,
      max: 10,
      default: null,
    },
    teamwork: {
      type: Number,
      min: 0,
      max: 10,
      default: null,
    },
    discipline: {
      type: Number,
      min: 0,
      max: 10,
      default: null,
    },
    initiative: {
      type: Number,
      min: 0,
      max: 10,
      default: null,
    },
    strengths: {
      type: String,
      default: "",
      trim: true,
    },
    areasForImprovement: {
      type: String,
      default: "",
      trim: true,
    },
    overallRating: {
      type: Number,
      min: 0,
      max: 10,
      default: null,
    },
    mentorRemarks: {
      type: String,
      default: "",
      trim: true,
    },
  },
  completionReport: {
    generated: {
      type: Boolean,
      default: false,
    },
    reportNumber: {
      type: String,
      default: "",
      trim: true,
      index: true,
    },
    pdfPath: {
      type: String,
      default: "",
      trim: true,
    },
    generatedAt: {
      type: Date,
      default: null,
    },
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  appliedAt: {
    type: Date,
    default: Date.now,
  },
});

// A student should not be able to apply to the same internship twice.
applicationSchema.index({ student: 1, internship: 1 }, { unique: true });
applicationSchema.index({ student: 1, appliedAt: -1 });
applicationSchema.index({ internship: 1, status: 1, appliedAt: -1 });
applicationSchema.index({ status: 1, appliedAt: -1 });

const Application = mongoose.model("Application", applicationSchema);

export default Application;
