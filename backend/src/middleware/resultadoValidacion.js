import { validationResult } from "express-validator";

const resultadoValidacion = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      mensaje: errors.array()[0].msg,
      errores: errors.array(),
    });
  }
  next();
};

export default resultadoValidacion;
