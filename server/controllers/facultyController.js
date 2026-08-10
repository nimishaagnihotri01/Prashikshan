import Application from "../models/Application.js";
import FacultyProfile from "../models/FacultyProfile.js";
import Internship from "../models/Internship.js";
import StudentProfile from "../models/StudentProfile.js";
import User from "../models/User.js";
import VerificationAudit from "../models/VerificationAudit.js";
import { createNotification } from "../utils/notifications.js";
import {
  getInstituteName,
  instituteMatches,
  instituteMatchQuery,
} from "../utils/institute.js";

const ensureFaculty = (req, res) => {
  if (req.user.role !== "FACULTY") {
    res.status(403).json({
      success: false,
      message: "Only faculty users can access this resource",
    });
    return false;
  }

  return true;
};

const getFacultyProfile = async (facultyId) => FacultyProfile.findOne({ user: facultyId });

const getFacultyInstitute = (facultyProfile) => getInstituteName(facultyProfile);

const requireFacultyInstitute = (facultyProfile, res) => {
  const institute = getFacultyInstitute(facultyProfile);

  if (!institute) {
    res.status(400).json({
      success: false,
      message: "Faculty institute profile is required before viewing students",
    });
    return "";
  }

  return institute;
};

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

// getFacultyStudents returns registered students from the faculty's institute.
export const getFacultyStudents = async (req, res, next) => {
  try {
    if (!ensureFaculty(req, res)) return;

    const facultyProfile = await getFacultyProfile(req.user._id);
    const facultyInstitute = requireFacultyInstitute(facultyProfile, res);

    if (!facultyInstitute) return;

    const profiles = await StudentProfile.find(instituteMatchQuery(facultyInstitute));
    const students = await User.find({
      role: "STUDENT",
      _id: { $in: profiles.map((profile) => profile.user) },
    })
      .select("name email role institute verificationStatus verifiedBy verifiedAt createdAt")
      .sort({ createdAt: -1 });

    const profilesByUser = new Map(
      profiles.map((profile) => [profile.user.toString(), profile])
    );

    const studentsWithProfiles = students.map((student) => ({
      _id: student._id,
      name: student.name,
      email: student.email,
      role: student.role,
      institute: student.institute,
      verificationStatus: student.verificationStatus,
      verifiedBy: student.verifiedBy,
      verifiedAt: student.verifiedAt,
      createdAt: student.createdAt,
      profile: profilesByUser.get(student._id.toString()) || null,
    }));

    return res.status(200).json({
      success: true,
      students: studentsWithProfiles,
    });
  } catch (error) {
    return next(error);
  }
};

// getFacultyApplications returns applications submitted by students from the faculty's institute.
export const getFacultyApplications = async (req, res, next) => {
  try {
    if (!ensureFaculty(req, res)) return;

    const facultyProfile = await getFacultyProfile(req.user._id);
    const facultyInstitute = requireFacultyInstitute(facultyProfile, res);

    if (!facultyInstitute) return;

    const studentProfiles = await StudentProfile.find(instituteMatchQuery(facultyInstitute)).select("user");
    const studentIds = studentProfiles.map((profile) => profile.user);

    const applications = await Application.find({ student: { $in: studentIds } })
      .populate(applicationPopulate)
      .sort({ appliedAt: -1 });

    const studentsCount = await User.countDocuments({ role: "STUDENT", _id: { $in: studentIds } });
    const internshipsCount = await Internship.countDocuments();

    return res.status(200).json({
      success: true,
      applications,
      stats: {
        students: studentsCount,
        applications: applications.length,
        internships: internshipsCount,
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const getFacultyProgress = async (req, res, next) => {
  try {
    if (!ensureFaculty(req, res)) return;

    const facultyProfile = await getFacultyProfile(req.user._id);
    const facultyInstitute = requireFacultyInstitute(facultyProfile, res);

    if (!facultyInstitute) return;

    const studentProfiles = await StudentProfile.find(instituteMatchQuery(facultyInstitute));
    const studentIds = studentProfiles.map((profile) => profile.user);
    const verifiedStudents = await User.find({
      role: "STUDENT",
      verificationStatus: "VERIFIED",
      _id: { $in: studentIds },
    }).select("name email role institute verificationStatus verifiedBy verifiedAt createdAt");

    const verifiedStudentIds = verifiedStudents.map((student) => student._id);
    const applications = await Application.find({ student: { $in: verifiedStudentIds } })
      .populate(applicationPopulate)
      .sort({ appliedAt: -1 });

    const latestByStudent = new Map();
    applications.forEach((application) => {
      const studentId = application.student?._id?.toString();
      if (!studentId || latestByStudent.has(studentId)) return;
      latestByStudent.set(studentId, application);
    });

    const profilesByUser = new Map(
      studentProfiles.map((profile) => [profile.user.toString(), profile])
    );

    const progress = verifiedStudents.map((student) => {
      const currentApplication = latestByStudent.get(student._id.toString()) || null;
      const latestUpdate =
        currentApplication?.statusHistory?.[currentApplication.statusHistory.length - 1]?.changedAt ||
        currentApplication?.appliedAt ||
        null;

      return {
        _id: student._id,
        student,
        profile: profilesByUser.get(student._id.toString()) || null,
        application: currentApplication,
        currentStatus: currentApplication?.status || "No Application",
        company: currentApplication?.internship?.company || "",
        appliedAt: currentApplication?.appliedAt || null,
        latestUpdate,
        timeline: currentApplication?.activities || [],
      };
    });

    return res.status(200).json({
      success: true,
      institute: facultyInstitute,
      progress,
    });
  } catch (error) {
    return next(error);
  }
};

export const getStudentVerificationQueue = async (req, res, next) => {
  try {
    if (!ensureFaculty(req, res)) return;

    const facultyProfile = await getFacultyProfile(req.user._id);

    const facultyInstitute = requireFacultyInstitute(facultyProfile, res);

    if (!facultyInstitute) return;

    const profiles = await StudentProfile.find(instituteMatchQuery(facultyInstitute)).populate(
      "user",
      "name email role institute verificationStatus verifiedBy verifiedAt verificationRemarks rejectionReason createdAt"
    );

    return res.status(200).json({
      success: true,
      college: facultyProfile.college || facultyInstitute,
      institute: facultyInstitute,
      students: profiles,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateStudentVerification = async (req, res, next) => {
  try {
    if (!ensureFaculty(req, res)) return;

    const { studentId } = req.params;
    const { action, note = "" } = req.body;

    if (!["APPROVE", "REJECT", "REVOKE"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Action must be APPROVE, REJECT, or REVOKE",
      });
    }

    const facultyProfile = await getFacultyProfile(req.user._id);
    const profile = await StudentProfile.findOne({ user: studentId });
    const student = await User.findById(studentId);

    const facultyInstitute = requireFacultyInstitute(facultyProfile, res);

    if (!facultyInstitute) return;

    if (!student || student.role !== "STUDENT" || !profile) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    if (!instituteMatches(getInstituteName(profile), facultyInstitute)) {
      return res.status(403).json({
        success: false,
        message: "Faculty can only verify students from their own college",
      });
    }

    const nextStatus =
      action === "APPROVE" ? "VERIFIED" : action === "REVOKE" ? "PENDING" : "REJECTED";
    student.institute = getInstituteName(profile);
    student.verificationStatus = nextStatus;
    student.verifiedBy = action === "APPROVE" ? req.user._id : null;
    student.verifiedAt = action === "APPROVE" ? new Date() : null;
    student.verificationRemarks = note;
    student.rejectionReason = action === "REJECT" ? note : "";
    await student.save();

    profile.verifiedByFaculty = action === "APPROVE" ? req.user._id : null;
    profile.verifiedCollege = action === "APPROVE" ? facultyProfile.college || facultyInstitute : "";
    profile.verificationDate = action === "APPROVE" ? new Date() : null;
    profile.verificationHistory.push({
      status: nextStatus,
      note,
      changedBy: req.user._id,
    });
    await profile.save();
    await VerificationAudit.create({
      subject: student._id,
      subjectRole: "STUDENT",
      action,
      status: nextStatus,
      remarks: note,
      performedBy: req.user._id,
      performedByRole: req.user.role,
    });
    await createNotification({
      recipient: student._id,
      type: action === "APPROVE" ? "VERIFICATION_APPROVED" : "VERIFICATION_REVOKED",
      title:
        action === "APPROVE"
          ? "Student verification approved"
          : action === "REVOKE"
            ? "Student verification revoked"
            : "Student verification rejected",
      message:
        action === "APPROVE"
          ? `You are now a verified student of ${facultyProfile.college || facultyInstitute}.`
          : note || `Your student verification status is now ${nextStatus}.`,
    });

    return res.status(200).json({
      success: true,
      message:
        action === "APPROVE"
          ? "Student verified successfully"
          : action === "REVOKE"
            ? "Student verification revoked"
            : "Student verification rejected",
      student: await StudentProfile.findById(profile._id).populate(
        "user",
        "name email role institute verificationStatus verifiedBy verifiedAt rejectionReason"
      ),
    });
  } catch (error) {
    return next(error);
  }
};
