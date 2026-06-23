import Application from "../models/Application.js";
import Internship from "../models/Internship.js";
import StudentProfile from "../models/StudentProfile.js";
import User from "../models/User.js";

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

// getFacultyStudents returns all registered students with available profile data.
export const getFacultyStudents = async (req, res, next) => {
  try {
    if (!ensureFaculty(req, res)) return;

    const students = await User.find({ role: "STUDENT" })
      .select("name email role createdAt")
      .sort({ createdAt: -1 });

    const profiles = await StudentProfile.find({
      user: { $in: students.map((student) => student._id) },
    });

    const profilesByUser = new Map(
      profiles.map((profile) => [profile.user.toString(), profile])
    );

    const studentsWithProfiles = students.map((student) => ({
      _id: student._id,
      name: student.name,
      email: student.email,
      role: student.role,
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

// getFacultyApplications returns all applications with student and internship data.
export const getFacultyApplications = async (req, res, next) => {
  try {
    if (!ensureFaculty(req, res)) return;

    const applications = await Application.find()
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

    const studentsCount = await User.countDocuments({ role: "STUDENT" });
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
