import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import CompanyProfile from "../models/CompanyProfile.js";
import StudentProfile from "../models/StudentProfile.js";

const reportsDir = path.resolve("uploads", "reports");

const ensureReportsDir = () => {
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }
};

const formatDate = (value) => {
  if (!value) return "Not recorded";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const printable = (value, fallback = "Not recorded") => {
  if (value === null || value === undefined || value === "") return fallback;
  return String(value);
};

const resolveStoredPath = (storedPath) => {
  if (!storedPath) return "";
  if (/^https?:\/\//i.test(storedPath)) return "";
  return path.resolve(storedPath.replace(/^\//, ""));
};

const addImageIfAvailable = (doc, imagePath, x, y, options) => {
  if (!imagePath || !fs.existsSync(imagePath)) return false;

  try {
    doc.image(imagePath, x, y, options);
    return true;
  } catch {
    return false;
  }
};

const addSectionTitle = (doc, title) => {
  doc.moveDown(0.9);
  doc.fontSize(13).fillColor("#0f172a").font("Helvetica-Bold").text(title);
  doc.moveDown(0.35);
  doc.strokeColor("#cbd5e1").lineWidth(0.7).moveTo(50, doc.y).lineTo(545, doc.y).stroke();
  doc.moveDown(0.55);
};

const addField = (doc, label, value) => {
  doc
    .fontSize(9)
    .fillColor("#64748b")
    .font("Helvetica-Bold")
    .text(label.toUpperCase(), { continued: false });
  doc
    .fontSize(11)
    .fillColor("#0f172a")
    .font("Helvetica")
    .text(printable(value), { lineGap: 2 });
  doc.moveDown(0.45);
};

const scoreLine = (label, value) =>
  `${label}: ${value === null || value === undefined || value === "" ? "Not rated" : `${value}/10`}`;

export const generateCompletionReport = async ({ application, generatedBy }) => {
  ensureReportsDir();

  await application.populate([
    { path: "student", select: "name email institute verificationStatus verifiedBy verifiedAt" },
    {
      path: "internship",
      select: "title company location duration stipend createdBy",
      populate: { path: "createdBy", select: "name email role verificationStatus" },
    },
  ]);

  const [studentProfile, companyProfile] = await Promise.all([
    StudentProfile.findOne({ user: application.student?._id }),
    CompanyProfile.findOne({ user: application.internship?.createdBy?._id }),
  ]);

  const reportNumber =
    application.completionReport?.reportNumber ||
    `PR-${new Date().getFullYear()}-${application._id.toString().slice(-8).toUpperCase()}`;
  const relativePath = `/uploads/reports/${reportNumber}.pdf`;
  const absolutePath = path.resolve("uploads", "reports", `${reportNumber}.pdf`);
  const verificationUrl = `${process.env.PUBLIC_APP_URL || "http://localhost:5000"}/api/applications/${application._id}/report/download`;
  const qrDataUrl = await QRCode.toDataURL(verificationUrl);
  const qrBuffer = Buffer.from(qrDataUrl.split(",")[1], "base64");
  const companyLogoPath = resolveStoredPath(companyProfile?.companyLogo);

  const doc = new PDFDocument({
    size: "A4",
    margin: 50,
    info: {
      Title: "Internship Completion Report",
      Author: "Prashikshan",
      Subject: reportNumber,
    },
  });
  const stream = fs.createWriteStream(absolutePath);
  doc.pipe(stream);

  doc.rect(0, 0, 595.28, 841.89).fill("#ffffff");
  doc
    .rect(0, 0, 595.28, 105)
    .fill("#0f172a")
    .fillColor("#ffffff")
    .font("Helvetica-Bold")
    .fontSize(22)
    .text("Internship Completion Report", 50, 34)
    .font("Helvetica")
    .fontSize(10)
    .fillColor("#cbd5e1")
    .text(`Report No: ${reportNumber}`, 50, 66)
    .text(`Generated: ${formatDate(new Date())}`, 50, 82);

  if (!addImageIfAvailable(doc, companyLogoPath, 420, 29, { fit: [44, 44], align: "center", valign: "center" })) {
    doc
      .roundedRect(420, 29, 44, 44, 8)
      .fill("#1e293b")
      .fillColor("#e2e8f0")
      .font("Helvetica-Bold")
      .fontSize(16)
      .text(printable(companyProfile?.companyName || application.internship?.company, "P").slice(0, 1), 420, 42, {
        width: 44,
        align: "center",
      });
  }

  doc.image(qrBuffer, 493, 24, { width: 62, height: 62 });
  doc
    .fontSize(7)
    .fillColor("#cbd5e1")
    .text("Scan to verify", 493, 88, { width: 62, align: "center" });

  doc.y = 130;
  doc
    .roundedRect(50, 118, 495, 48, 8)
    .fill("#f8fafc")
    .strokeColor("#e2e8f0")
    .stroke()
    .font("Helvetica-Bold")
    .fontSize(10)
    .fillColor("#475569")
    .text("This certificate-style report summarizes the recorded internship lifecycle, verification state, and mentor evaluation.", 66, 134, {
      width: 460,
      lineGap: 2,
    });

  doc.y = 178;
  addSectionTitle(doc, "Student Details");
  addField(doc, "Name", application.student?.name);
  addField(doc, "Email", application.student?.email);
  addField(doc, "Institute", studentProfile?.institute || studentProfile?.college || application.student?.institute);
  addField(doc, "Department", studentProfile?.department);
  addField(doc, "Enrollment Number", studentProfile?.enrollmentNumber);

  addSectionTitle(doc, "Company & Internship Details");
  addField(doc, "Company", companyProfile?.companyName || application.internship?.company);
  addField(doc, "Company Email", companyProfile?.officialEmail || application.internship?.createdBy?.email);
  addField(doc, "Internship", application.internship?.title);
  addField(doc, "Location", application.internship?.location);
  addField(doc, "Duration", application.internship?.duration);
  addField(doc, "Start Date", formatDate(application.internshipStartedAt));
  addField(doc, "Completion Date", formatDate(application.internshipCompletedAt || new Date()));

  const evaluation = application.mentorEvaluation || {};
  addSectionTitle(doc, "Mentor Evaluation");
  addField(doc, "Mentor", evaluation.mentorName);
  addField(doc, "Mentor Email", evaluation.mentorEmail);
  doc
    .fontSize(11)
    .fillColor("#0f172a")
    .font("Helvetica")
    .text(
      [
        scoreLine("Technical Skills", evaluation.technicalSkills),
        scoreLine("Communication", evaluation.communication),
        scoreLine("Teamwork", evaluation.teamwork),
        scoreLine("Discipline", evaluation.discipline),
        scoreLine("Initiative", evaluation.initiative),
        scoreLine("Overall Rating", evaluation.overallRating),
      ].join("\n"),
      { lineGap: 4 }
    );

  addSectionTitle(doc, "Performance Notes");
  addField(doc, "Strengths", evaluation.strengths);
  addField(doc, "Areas for Improvement", evaluation.areasForImprovement);
  addField(doc, "Mentor Remarks", evaluation.mentorRemarks || application.remarks);

  doc.moveDown(1.3);
  doc
    .fontSize(9)
    .fillColor("#64748b")
    .text(
      "This report was generated by Prashikshan from the internship lifecycle record and is linked to the completed internship application."
    );

  doc
    .fontSize(8)
    .fillColor("#94a3b8")
    .text(`Verification URL: ${verificationUrl}`, 50, 806, {
      width: 495,
      align: "center",
    });

  doc.end();

  await new Promise((resolve, reject) => {
    stream.on("finish", resolve);
    stream.on("error", reject);
  });

  application.completionReport = {
    generated: true,
    reportNumber,
    pdfPath: relativePath,
    generatedAt: new Date(),
    generatedBy,
  };

  return application.completionReport;
};
