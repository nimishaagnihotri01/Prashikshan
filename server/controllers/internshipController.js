import Internship from "../models/Internship.js";

const toSkillsArray = (skillsRequired) => {
  if (Array.isArray(skillsRequired)) {
    return skillsRequired
      .map((skill) => String(skill).trim())
      .filter((skill) => skill.length > 0);
  }

  if (typeof skillsRequired === "string") {
    return skillsRequired
      .split(",")
      .map((skill) => skill.trim())
      .filter((skill) => skill.length > 0);
  }

  return [];
};

// createInternship allows only COMPANY users to publish internships.
export const createInternship = async (req, res, next) => {
  try {
    if (req.user.role !== "COMPANY") {
      return res.status(403).json({
        success: false,
        message: "Only company users can create internships",
      });
    }

    const {
      title,
      company,
      description,
      location,
      stipend,
      duration,
      skillsRequired,
    } = req.body;

    if (!title || !company || !description || !location || !stipend || !duration) {
      return res.status(400).json({
        success: false,
        message:
          "Title, company, description, location, stipend, and duration are required",
      });
    }

    const internship = await Internship.create({
      title,
      company,
      description,
      location,
      stipend,
      duration,
      skillsRequired: toSkillsArray(skillsRequired),
      createdBy: req.user._id,
    });

    const populatedInternship = await internship.populate(
      "createdBy",
      "name email role verificationStatus verifiedBy verifiedAt"
    );

    return res.status(201).json({
      success: true,
      message: "Internship created successfully",
      internship: populatedInternship,
    });
  } catch (error) {
    return next(error);
  }
};

// getInternships returns all internships with company creator details.
export const getInternships = async (req, res, next) => {
  try {
    const internships = await Internship.find()
      .populate("createdBy", "name email role verificationStatus verifiedBy verifiedAt")
      .sort({ createdAt: -1 });
    const sortedInternships = internships.sort((left, right) => {
      const leftVerified = left.createdBy?.verificationStatus === "VERIFIED" ? 1 : 0;
      const rightVerified = right.createdBy?.verificationStatus === "VERIFIED" ? 1 : 0;
      return rightVerified - leftVerified || new Date(right.createdAt) - new Date(left.createdAt);
    });

    return res.status(200).json({
      success: true,
      internships: sortedInternships,
    });
  } catch (error) {
    return next(error);
  }
};

// getCompanyInternships returns internships created by the logged-in company.
export const getCompanyInternships = async (req, res, next) => {
  try {
    if (req.user.role !== "COMPANY") {
      return res.status(403).json({
        success: false,
        message: "Only company users can view their internships",
      });
    }

    const internships = await Internship.find({ createdBy: req.user._id })
      .populate("createdBy", "name email role verificationStatus verifiedBy verifiedAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      internships,
    });
  } catch (error) {
    return next(error);
  }
};

// getInternshipById returns a single internship by MongoDB id.
export const getInternshipById = async (req, res, next) => {
  try {
    const internship = await Internship.findById(req.params.id).populate(
      "createdBy",
      "name email role verificationStatus verifiedBy verifiedAt"
    );

    if (!internship) {
      return res.status(404).json({
        success: false,
        message: "Internship not found",
      });
    }

    return res.status(200).json({
      success: true,
      internship,
    });
  } catch (error) {
    return next(error);
  }
};
