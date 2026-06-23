import Application from "../models/Application.js";
import Internship from "../models/Internship.js";

// createApplication allows only STUDENT users to apply for internships.
export const createApplication = async (req, res, next) => {
  try {
    if (req.user.role !== "STUDENT") {
      return res.status(403).json({
        success: false,
        message: "Only student users can apply for internships",
      });
    }

    const { internship } = req.body;

    if (!internship) {
      return res.status(400).json({
        success: false,
        message: "Internship id is required",
      });
    }

    const internshipExists = await Internship.findById(internship);

    if (!internshipExists) {
      return res.status(404).json({
        success: false,
        message: "Internship not found",
      });
    }

    const existingApplication = await Application.findOne({
      student: req.user._id,
      internship,
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this internship",
      });
    }

    const application = await Application.create({
      student: req.user._id,
      internship,
    });

    const populatedApplication = await application.populate([
      { path: "student", select: "name email role" },
      { path: "internship", select: "title company location duration stipend" },
    ]);

    return res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      application: populatedApplication,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this internship",
      });
    }

    return next(error);
  }
};

// getMyApplications returns applications submitted by the logged-in student.
export const getMyApplications = async (req, res, next) => {
  try {
    if (req.user.role !== "STUDENT") {
      return res.status(403).json({
        success: false,
        message: "Only student users can view their applications",
      });
    }

    const applications = await Application.find({ student: req.user._id })
      .populate("student", "name email role")
      .populate({
        path: "internship",
        select: "title company location duration stipend createdBy",
        populate: {
          path: "createdBy",
          select: "name email role",
        },
      })
      .sort({ appliedAt: -1 });

    return res.status(200).json({
      success: true,
      applications,
    });
  } catch (error) {
    return next(error);
  }
};

// getCompanyApplicants returns applicants for internships created by the company.
export const getCompanyApplicants = async (req, res, next) => {
  try {
    if (req.user.role !== "COMPANY") {
      return res.status(403).json({
        success: false,
        message: "Only company users can view applicants",
      });
    }

    const companyInternships = await Internship.find({
      createdBy: req.user._id,
    }).select("_id");

    const internshipIds = companyInternships.map((internship) => internship._id);

    const applications = await Application.find({
      internship: { $in: internshipIds },
    })
      .populate("student", "name email role")
      .populate("internship", "title company location duration stipend")
      .sort({ appliedAt: -1 });

    return res.status(200).json({
      success: true,
      applications,
    });
  } catch (error) {
    return next(error);
  }
};
