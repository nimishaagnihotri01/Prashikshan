import mongoose from "mongoose";

const verificationAuditSchema = new mongoose.Schema({
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  subjectRole: {
    type: String,
    enum: ["STUDENT", "FACULTY", "COMPANY", "ADMIN"],
    required: true,
  },
  action: {
    type: String,
    enum: ["APPROVE", "REJECT", "REVOKE", "SUSPEND", "RESTORE", "REQUEST_MORE_INFO"],
    required: true,
  },
  status: {
    type: String,
    enum: ["PENDING", "VERIFIED", "REJECTED", "SUSPENDED"],
    required: true,
  },
  remarks: {
    type: String,
    default: "",
    trim: true,
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  performedByRole: {
    type: String,
    enum: ["STUDENT", "FACULTY", "COMPANY", "ADMIN"],
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

verificationAuditSchema.index({ subjectRole: 1, createdAt: -1 });
verificationAuditSchema.index({ performedBy: 1, createdAt: -1 });

const VerificationAudit = mongoose.model("VerificationAudit", verificationAuditSchema);

export default VerificationAudit;
