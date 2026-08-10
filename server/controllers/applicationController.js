import fs from "fs";
import path from "path";
import Application, { ACTIVE_APPLICATION_STATUSES } from "../models/Application.js";
import Internship from "../models/Internship.js";
import StudentProfile from "../models/StudentProfile.js";
import FacultyProfile from "../models/FacultyProfile.js";
import { generateCompletionReport } from "../utils/reportGenerator.js";
import { createNotifications } from "../utils/notifications.js";
import { getInstituteName, instituteMatches } from "../utils/institute.js";

const applicationPopulate = [
  { path: "student", select: "name email role institute verificationStatus verifiedBy verifiedAt" },
  {
    path: "internship",
    select: "title company location duration stipend createdBy",
    populate: {
      path: "createdBy",
      select: "name email role verificationStatus",
    },
  },
  { path: "statusHistory.changedBy", select: "name email role" },
  { path: "activities.performedBy", select: "name email role" },
  { path: "completionReport.generatedBy", select: "name email role" },
];

const parseScore = (value) => {
  if (value === "" || value === null || value === undefined) return null;
  const score = Number(value);
  if (Number.isNaN(score)) return null;
  return Math.max(0, Math.min(10, score));
};

const STATUS_ALIASES = {
  Apply: "Applied",
  Interview: "Interview Scheduled",
  Offer: "Offer Sent",
  PENDING: "Applied",
  SHORTLISTED: "Shortlisted",
  SELECTED: "Selected",
  REJECTED: "Rejected",
};

const normalizeStatus = (status) => STATUS_ALIASES[status] || status;

const normalizeEvaluation = (evaluation = {}) => ({
  mentorName: evaluation.mentorName || "",
  mentorEmail: evaluation.mentorEmail || "",
  technicalSkills: parseScore(evaluation.technicalSkills),
  communication: parseScore(evaluation.communication),
  teamwork: parseScore(evaluation.teamwork),
  discipline: parseScore(evaluation.discipline),
  initiative: parseScore(evaluation.initiative),
  strengths: evaluation.strengths || "",
  areasForImprovement: evaluation.areasForImprovement || "",
  overallRating: parseScore(evaluation.overallRating),
  mentorRemarks: evaluation.mentorRemarks || "",
});

const hasReportAccess = async (application, user) => {
  if (user.role === "ADMIN") return true;
  if (user.role === "STUDENT") {
    return application.student?._id?.toString() === user._id.toString();
  }
  if (user.role === "COMPANY") {
    return application.internship?.createdBy?._id?.toString() === user._id.toString();
  }
  if (user.role === "FACULTY") {
    const [facultyProfile, studentProfile] = await Promise.all([
      FacultyProfile.findOne({ user: user._id }),
      StudentProfile.findOne({ user: application.student?._id }),
    ]);
    return instituteMatches(getInstituteName(studentProfile), getInstituteName(facultyProfile));
  }

  return false;
};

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
      statusHistory: [
        {
          status: "Applied",
          remarks: "Application submitted by student.",
          changedBy: req.user._id,
        },
      ],
      activities: [
        {
          event: "APPLICATION_SUBMITTED",
          title: "Application submitted",
          description: "Student submitted the internship application.",
          performedBy: req.user._id,
        },
      ],
    });

    await createNotifications([
      {
        recipient: internshipExists.createdBy,
        type: "APPLICATION_SUBMITTED",
        title: "New internship application",
        message: `${req.user.name} applied for ${internshipExists.title}.`,
        application: application._id,
      },
    ]);

    const populatedApplication = await application.populate(applicationPopulate);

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
      .populate(applicationPopulate)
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
      .populate(applicationPopulate)
      .sort({ appliedAt: -1 });

    const profiles = await StudentProfile.find({
      user: { $in: applications.map((application) => application.student?._id).filter(Boolean) },
    });
    const profilesByUser = new Map(
      profiles.map((profile) => [profile.user.toString(), profile])
    );
    const applicationsWithProfiles = applications.map((application) => ({
      ...application.toObject(),
      studentProfile: profilesByUser.get(application.student?._id?.toString()) || null,
    }));

    return res.status(200).json({
      success: true,
      applications: applicationsWithProfiles,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateApplicationStatus = async (req, res, next) => {
  try {
    if (req.user.role !== "COMPANY") {
      return res.status(403).json({
        success: false,
        message: "Only company users can update application statuses",
      });
    }

    const { id } = req.params;
    const {
      status: requestedStatus,
      remarks = "",
      interview = {},
      mentorEvaluation = {},
      internshipStartedAt,
      internshipCompletedAt,
    } = req.body;
    const status = normalizeStatus(requestedStatus);

    if (!ACTIVE_APPLICATION_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status",
        allowedStatuses: ACTIVE_APPLICATION_STATUSES,
      });
    }

    const application = await Application.findById(id).populate({
      path: "internship",
      select: "title company location duration stipend createdBy",
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    if (application.internship?.createdBy?.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only the company that owns this internship can update the application",
      });
    }

    if (!application.statusHistory?.length && application.status) {
      application.statusHistory = application.statusHistory || [];
      application.statusHistory.push({
        status: normalizeStatus(application.status),
        remarks: "Existing application status before lifecycle tracking.",
        changedBy: req.user._id,
        changedAt: application.appliedAt || new Date(),
      });
    }

    if (!application.activities?.length && application.status) {
      application.activities = application.activities || [];
      application.activities.push({
        event: "LEGACY_APPLICATION_IMPORTED",
        title: "Lifecycle tracking started",
        description: `Existing application status was ${application.status}.`,
        performedBy: req.user._id,
        createdAt: application.appliedAt || new Date(),
      });
    }

    application.status = status;
    application.remarks = remarks;
    application.statusHistory.push({
      status,
      remarks,
      changedBy: req.user._id,
    });

    const activityTitles = {
      Applied: "Application marked applied",
      "Under Review": "Application moved under review",
      Shortlisted: "Student shortlisted",
      "Interview Scheduled": "Interview scheduled",
      "Interview Completed": "Interview completed",
      Selected: "Student selected",
      Rejected: "Application rejected",
      "Offer Sent": "Offer sent",
      "Offer Accepted": "Offer accepted",
      "Internship Started": "Internship started",
      "Mid Evaluation": "Mid evaluation recorded",
      "Internship Completed": "Internship completed",
      Withdrawn: "Application withdrawn",
    };

    application.activities.push({
      event: `STATUS_${status.toUpperCase().replace(/\s+/g, "_")}`,
      title: activityTitles[status] || `Status changed to ${status}`,
      description: remarks || `Application status updated to ${status}.`,
      performedBy: req.user._id,
      metadata: { status },
    });

    if (status === "Interview Scheduled") {
      application.interview = {
        scheduledAt: interview.scheduledAt || null,
        mode: interview.mode || "",
        meetingLink: interview.meetingLink || "",
      };
    }

    if (status === "Internship Started") {
      application.internshipStartedAt = internshipStartedAt || new Date();
    }

    if (status === "Internship Completed") {
      application.internshipCompletedAt = internshipCompletedAt || new Date();
      application.mentorEvaluation = normalizeEvaluation(mentorEvaluation);
      await generateCompletionReport({ application, generatedBy: req.user._id });
      application.activities.push({
        event: "REPORT_GENERATED",
        title: "Performance report generated",
        description: `Completion report ${application.completionReport.reportNumber} is ready for download.`,
        performedBy: req.user._id,
      });
    }

    await application.save();

    const notificationType =
      status === "Interview Scheduled"
        ? "INTERVIEW_SCHEDULED"
        : status === "Internship Started"
          ? "INTERNSHIP_STARTED"
          : status === "Internship Completed"
            ? "INTERNSHIP_COMPLETED"
            : "APPLICATION_STATUS_CHANGED";

    const studentProfile = await StudentProfile.findOne({ user: application.student });
    const facultyInstituteConditions = studentProfile
      ? [
          { institute: studentProfile.institute },
          { college: studentProfile.college },
        ].filter((condition) => Object.values(condition)[0])
      : [];
    const facultyProfiles =
      facultyInstituteConditions.length > 0
        ? await FacultyProfile.find({ $or: facultyInstituteConditions }).select("user")
        : [];

    const notifications = [
      {
        recipient: application.student,
        type: notificationType,
        title: `Application status: ${status}`,
        message: remarks || `Your application for ${application.internship?.title} is now ${status}.`,
        application: application._id,
      },
      ...facultyProfiles.map((profile) => ({
        recipient: profile.user,
        type: notificationType,
        title: `Student internship status: ${status}`,
        message: `${application.internship?.title} at ${application.internship?.company} was updated to ${status}.`,
        application: application._id,
      })),
    ];

    if (status === "Internship Completed") {
      notifications.push({
        recipient: application.student,
        type: "REPORT_GENERATED",
        title: "Internship report generated",
        message: "Your internship completion report is ready to download.",
        application: application._id,
      });
      notifications.push(
        ...facultyProfiles.map((profile) => ({
          recipient: profile.user,
          type: "REPORT_GENERATED",
          title: "Student internship report generated",
          message: `Completion report for ${application.internship?.title} is ready.`,
          application: application._id,
        }))
      );
    }

    await createNotifications(notifications);

    const populatedApplication = await Application.findById(application._id).populate(applicationPopulate);

    return res.status(200).json({
      success: true,
      message:
        status === "Internship Completed"
          ? "Application completed and report generated"
          : "Application status updated",
      application: populatedApplication,
    });
  } catch (error) {
    return next(error);
  }
};

export const downloadCompletionReport = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id).populate(applicationPopulate);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    if (!application.completionReport?.generated || !application.completionReport?.pdfPath) {
      return res.status(404).json({
        success: false,
        message: "Completion report is not available yet",
      });
    }

    if (!(await hasReportAccess(application, req.user))) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this report",
      });
    }

    const absolutePath = path.resolve(application.completionReport.pdfPath.replace(/^\//, ""));

    if (!fs.existsSync(absolutePath)) {
      return res.status(404).json({
        success: false,
        message: "Report file is missing",
      });
    }

    return res.download(
      absolutePath,
      `${application.completionReport.reportNumber || "internship-report"}.pdf`
    );
  } catch (error) {
    return next(error);
  }
};
