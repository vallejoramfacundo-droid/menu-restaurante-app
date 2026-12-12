import { body, param } from "express-validator";
import resultadoValidacion from "./resultadoValidacion.js";
import { REGEX_PASSWORD, reglasBaseRegistro } from "./validarAuth.js";

export const reglasAltaUsuarioAdmin = [
  ...reglasBaseRegistro,
  body("rol").optional().isIn(["cliente", "admin"]).withMessage("Rol inválido"),
  body("estado").optional().isIn(["activo", "inactivo"]).withMessage("Estado inválido"),
  resultadoValidacion,
];

export const reglasEstadoUsuario = [
  body("estado")
    .notEmpty().withMessage("El estado es obligatorio")
    .isIn(["activo", "inactivo"]).withMessage("El estado debe ser 'activo' o 'inactivo'"),
  resultadoValidacion,
];

export const reglasActualizarPerfil = [
  body("nombre")
    .trim()
    .notEmpty().withMessage("El nombre es obligatorio")
    .isLength({ min: 3, max: 100 }).withMessage("El nombre debe tener entre 3 y 100 caracteres"),
  body("password")
    .optional({ values: "falsy" })
    .matches(REGEX_PASSWORD).withMessage("La nueva contraseña debe tener 8-18 caracteres, mayúscula, minúscula, número y símbolo"),
  resultadoValidacion,
];

export const reglasContacto = [
  body("nombre")
    .trim()
    .notEmpty().withMessage("Tu nombre es obligatorio")
    .isLength({ min: 3, max: 80 }).withMessage("El nombre debe tener entre 3 y 80 caracteres"),
  body("email")
    .trim()
    .notEmpty().withMessage("Tu email es obligatorio")
    .isEmail().withMessage("Formato de email inválido")
    .normalizeEmail(),
  body("mensaje")
    .trim()
    .notEmpty().withMessage("El mensaje es obligatorio")
    .isLength({ min: 10, max: 600 }).withMessage("El mensaje debe tener entre 10 y 600 caracteres"),
  resultadoValidacion,
];

export const validarUsuarioID = [
  param("id").isMongoId().withMessage("El id de usuario no tiene un formato válido de MongoDB"),
  resultadoValidacion,
];
