import Application from "../models/Application.js";
import CompanyProfile from "../models/CompanyProfile.js";
import FacultyProfile from "../models/FacultyProfile.js";
import Internship from "../models/Internship.js";
import StudentProfile from "../models/StudentProfile.js";
import User from "../models/User.js";
import VerificationAudit from "../models/VerificationAudit.js";
import { createNotification } from "../utils/notifications.js";

const profilePopulate = "name email role institute verificationStatus verifiedBy verifiedAt verificationRemarks rejectionReason suspensionReason createdAt";

const profileModelForRole = (role) => {
  if (role === "COMPANY") return CompanyProfile;
  if (role === "FACULTY") return FacultyProfile;
  if (role === "STUDENT") return StudentProfile;
  return null;
};

const decorateUsers = async (users) => {
  const usersByRole = users.reduce((groups, user) => {
    if (!groups[user.role]) groups[user.role] = [];
    groups[user.role].push(user._id);
    return groups;
  }, {});

  const profileQueries = Object.entries(usersByRole)
    .map(([role, userIds]) => {
      const Model = profileModelForRole(role);
      return Model ? Model.find({ user: { $in: userIds } }) : null;
    })
    .filter(Boolean);

  const profiles = (await Promise.all(profileQueries)).flat();
  const profilesByUser = new Map(
    profiles.map((profile) => [profile.user.toString(), profile])
  );

  return users.map((user) => ({
    ...user.toObject(),
    profile: profilesByUser.get(user._id.toString()) || null,
  }));
};

export const getAdminStats = async (req, res, next) => {
  try {
    const [users, internships, applications] = await Promise.all([
      User.find().select(profilePopulate),
      Internship.countDocuments(),
      Application.countDocuments(),
    ]);

    const counts = users.reduce(
      (summary, user) => {
        summary.roles[user.role] = (summary.roles[user.role] || 0) + 1;
        summary.statuses[user.verificationStatus] =
          (summary.statuses[user.verificationStatus] || 0) + 1;
        return summary;
      },
      { roles: {}, statuses: {} }
    );

    return res.status(200).json({
      success: true,
      stats: {
        users: users.length,
        internships,
        applications,
        roles: counts.roles,
        verificationStatuses: counts.statuses,
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const getAdminUsers = async (req, res, next) => {
  try {
    const { role, status } = req.query;
    const query = {};

    if (role && role !== "all") query.role = role;
    if (status && status !== "all") query.verificationStatus = status;

    const users = await User.find(query)
      .select(profilePopulate)
      .populate("verifiedBy", "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      users: await decorateUsers(users),
    });
  } catch (error) {
    return next(error);
  }
};

export const getVerificationQueue = async (req, res, next) => {
  try {
    const pendingUsers = await User.find({
      role: "COMPANY",
      verificationStatus: "PENDING",
    })
      .select(profilePopulate)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      requests: await decorateUsers(pendingUsers),
    });
  } catch (error) {
    return next(error);
  }
};

export const updateUserVerification = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { action, reason = "" } = req.body;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.role === "ADMIN") {
      return res.status(400).json({
        success: false,
        message: "Admin verification is managed manually",
      });
    }

    if (user.role !== "COMPANY") {
      return res.status(403).json({
        success: false,
        message: "Admin verification actions are limited to company accounts",
      });
    }

    if (action === "APPROVE") {
      user.verificationStatus = "VERIFIED";
      user.verifiedBy = req.user._id;
      user.verifiedAt = new Date();
      user.verificationRemarks = reason;
      user.rejectionReason = "";
      user.suspensionReason = "";
    } else if (action === "REJECT") {
      user.verificationStatus = "REJECTED";
      user.verifiedBy = null;
      user.verifiedAt = null;
      user.verificationRemarks = reason;
      user.rejectionReason = reason;
    } else if (action === "SUSPEND") {
      user.verificationStatus = "SUSPENDED";
      user.suspensionReason = reason;
      user.verificationRemarks = reason;
    } else if (action === "REVOKE") {
      user.verificationStatus = "PENDING";
      user.verifiedBy = null;
      user.verifiedAt = null;
      user.verificationRemarks = reason;
      user.rejectionReason = "";
      user.suspensionReason = "";
    } else if (action === "RESTORE") {
      user.verificationStatus = user.role === "STUDENT" ? "PENDING" : "VERIFIED";
      user.suspensionReason = "";
      user.rejectionReason = "";
      user.verificationRemarks = reason;
      if (user.role !== "STUDENT") {
        user.verifiedBy = req.user._id;
        user.verifiedAt = new Date();
      }
    } else if (action === "REQUEST_MORE_INFO") {
      const Model = profileModelForRole(user.role);
      if (Model) {
        await Model.findOneAndUpdate(
          { user: user._id },
          {
            $set: {
              moreInfoRequested: true,
              moreInfoMessage: reason || "Please provide more information for verification.",
            },
          },
          { new: true }
        );
      }
    } else {
      return res.status(400).json({
        success: false,
        message: "Invalid verification action",
      });
    }

    await user.save();
    await VerificationAudit.create({
      subject: user._id,
      subjectRole: user.role,
      action,
      status: user.verificationStatus,
      remarks: reason,
      performedBy: req.user._id,
      performedByRole: req.user.role,
    });
    await createNotification({
      recipient: user._id,
      type: user.verificationStatus === "VERIFIED" ? "VERIFICATION_APPROVED" : "VERIFICATION_UPDATED",
      title:
        user.verificationStatus === "VERIFIED"
          ? "Verification approved"
          : "Verification status updated",
      message: reason || `Your verification status is now ${user.verificationStatus}.`,
    });

    return res.status(200).json({
      success: true,
      message: "Verification status updated",
      user: await User.findById(user._id)
        .select(profilePopulate)
        .populate("verifiedBy", "name email role"),
    });
  } catch (error) {
    return next(error);
  }
};
