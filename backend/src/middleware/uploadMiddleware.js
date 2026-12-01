const multer = require("multer");

// Keep the uploaded file in memory until its contents are validated.
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const isPdfMimeType = file.mimetype === "application/pdf";
  const hasPdfExtension = file.originalname.toLowerCase().endsWith(".pdf");

  if (!isPdfMimeType || !hasPdfExtension) {
    return cb(new Error("Only PDF files are allowed."));
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
    files: 1,
  },
});

module.exports = upload;