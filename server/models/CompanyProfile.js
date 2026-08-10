import mongoose from "mongoose";

const companyProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  companyName: {
    type: String,
    required: [true, "Company name is required"],
    trim: true,
  },
  industry: {
    type: String,
    default: "",
    trim: true,
  },
  website: {
    type: String,
    default: "",
    trim: true,
  },
  linkedinPage: {
    type: String,
    default: "",
    trim: true,
  },
  officialEmail: {
    type: String,
    default: "",
    lowercase: true,
    trim: true,
  },
  hrContactName: {
    type: String,
    default: "",
    trim: true,
  },
  hrContactNumber: {
    type: String,
    default: "",
    trim: true,
  },
  address: {
    type: String,
    default: "",
    trim: true,
  },
  gstNumber: {
    type: String,
    default: "",
    trim: true,
  },
  cinNumber: {
    type: String,
    default: "",
    trim: true,
  },
  registrationCertificate: {
    type: String,
    default: "",
    trim: true,
  },
  companyLogo: {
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

companyProfileSchema.index({ companyName: 1 });
companyProfileSchema.index({ industry: 1 });

const CompanyProfile = mongoose.model("CompanyProfile", companyProfileSchema);

export default CompanyProfile;
