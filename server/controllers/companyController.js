import FacultyProfile from "../models/FacultyProfile.js";
import User from "../models/User.js";
import VerificationAudit from "../models/VerificationAudit.js";
import { createNotification } from "../utils/notifications.js";

const facultySelect =
  "name email role institute verificationStatus verifiedBy verifiedAt verificationRemarks rejectionReason suspensionReason createdAt";

const decorateFacultyUsers = async (users) => {
  const profiles = await FacultyProfile.find({
    user: { $in: users.map((user) => user._id) },
  });
  const profilesByUser = new Map(
    profiles.map((profile) => [profile.user.toString(), profile])
  );

  return users.map((user) => ({
    ...user.toObject(),
    profile: profilesByUser.get(user._id.toString()) || null,
  }));
};

export const getFacultyVerificationQueueForCompany = async (req, res, next) => {
  try {
    if (req.user.role !== "COMPANY") {
      return res.status(403).json({
        success: false,
        message: "Only company users can view faculty verification requests",
      });
    }

    const facultyUsers = await User.find({
      role: "FACULTY",
      verificationStatus: { $in: ["PENDING", "REJECTED"] },
    })
      .select(facultySelect)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      requests: await decorateFacultyUsers(facultyUsers),
    });
  } catch (error) {
    return next(error);
  }
};

export const updateFacultyVerificationByCompany = async (req, res, next) => {
  try {
    if (req.user.role !== "COMPANY") {
      return res.status(403).json({
        success: false,
        message: "Only company users can verify faculty accounts",
      });
    }

    const { facultyId } = req.params;
    const { action, remarks = "" } = req.body;

    if (!["APPROVE", "REJECT", "REVOKE"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Action must be APPROVE, REJECT, or REVOKE",
      });
    }

    const faculty = await User.findById(facultyId);

    if (!faculty || faculty.role !== "FACULTY") {
      return res.status(404).json({
        success: false,
        message: "Faculty account not found",
      });
    }

    if (action === "APPROVE") {
      faculty.verificationStatus = "VERIFIED";
      faculty.verifiedBy = req.user._id;
      faculty.verifiedAt = new Date();
      faculty.rejectionReason = "";
    } else if (action === "REJECT") {
      faculty.verificationStatus = "REJECTED";
      faculty.verifiedBy = null;
      faculty.verifiedAt = null;
      faculty.rejectionReason = remarks;
    } else {
      faculty.verificationStatus = "PENDING";
      faculty.verifiedBy = null;
      faculty.verifiedAt = null;
      faculty.rejectionReason = "";
    }

    faculty.verificationRemarks = remarks;
    await faculty.save();

    await VerificationAudit.create({
      subject: faculty._id,
      subjectRole: "FACULTY",
      action,
      status: faculty.verificationStatus,
      remarks,
      performedBy: req.user._id,
      performedByRole: req.user.role,
    });

    await createNotification({
      recipient: faculty._id,
      type: action === "APPROVE" ? "VERIFICATION_APPROVED" : "VERIFICATION_REVOKED",
      title:
        action === "APPROVE"
          ? "Faculty verification approved"
          : "Faculty verification updated",
      message: remarks || `Your faculty verification status is now ${faculty.verificationStatus}.`,
    });

    const updatedFaculty = await User.findById(faculty._id)
      .select(facultySelect)
      .populate("verifiedBy", "name email role");

    return res.status(200).json({
      success: true,
      message: "Faculty verification updated",
      faculty: updatedFaculty,
    });
  } catch (error) {
    return next(error);
  }
};
