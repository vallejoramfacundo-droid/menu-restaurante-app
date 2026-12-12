import multer from "multer";

const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];
const ERRORES_MULTER = {
  LIMIT_FILE_SIZE: "La imagen supera el tamaño máximo permitido (2MB)",
  LIMIT_UNEXPECTED_FILE: 'El campo de la imagen debe llamarse "imagen"',
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (_, file, cb) =>
    TIPOS_PERMITIDOS.includes(file.mimetype)
      ? cb(null, true)
      : cb(new Error("Formato no permitido. Solo se aceptan JPG, PNG o WEBP"), false),
});

export const subirImagen = upload.single("imagen");

export const manejarErroresMulter = (err, req, res, next) => {
  if (!err) return next();
  const mensaje =
    err instanceof multer.MulterError
      ? ERRORES_MULTER[err.code] || err.message
      : err.message;
  return res.status(400).json({ mensaje });
};
