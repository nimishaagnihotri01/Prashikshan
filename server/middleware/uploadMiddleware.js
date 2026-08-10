import fs from "fs";
import path from "path";
import multer from "multer";

const uploadRoot = path.resolve("uploads");

if (!fs.existsSync(uploadRoot)) {
  fs.mkdirSync(uploadRoot, { recursive: true });
}

const allowedMimeTypes = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/jpg",
]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const roleFolder = String(req.body.role || req.user?.role || "general").toLowerCase();
    const destination = path.join(uploadRoot, roleFolder);

    fs.mkdirSync(destination, { recursive: true });
    cb(null, destination);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const safeBase = path
      .basename(file.originalname, ext)
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-|-$/g, "")
      .toLowerCase();

    cb(null, `${Date.now()}-${safeBase || "document"}${ext.toLowerCase()}`);
  },
});

export const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      return cb(new Error("Only PDF, PNG, JPG, and JPEG files are allowed"));
    }

    return cb(null, true);
  },
});

export const filePath = (file) => {
  if (!file) return "";
  return `/${file.path.replace(/\\/g, "/")}`;
};
