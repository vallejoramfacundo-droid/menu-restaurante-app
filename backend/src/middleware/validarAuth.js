import { body } from "express-validator";
import resultadoValidacion from "./resultadoValidacion.js";

export const REGEX_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,18}$/;

const reglaEmail = () =>
  body("email")
    .trim()
    .notEmpty().withMessage("El correo electrónico es obligatorio")
    .isEmail().withMessage("Formato de correo electrónico inválido")
    .normalizeEmail();

export const reglasBaseRegistro = [
  body("nombre")
    .trim()
    .notEmpty().withMessage("El nombre completo es obligatorio")
    .isLength({ min: 3, max: 100 }).withMessage("El nombre debe tener entre 3 y 100 caracteres"),
  reglaEmail(),
  body("password")
    .notEmpty().withMessage("La contraseña es obligatoria")
    .matches(REGEX_PASSWORD).withMessage("La contraseña debe tener 8-18 caracteres, mayúscula, minúscula, número y símbolo"),
];

export const reglasRegistro = [...reglasBaseRegistro, resultadoValidacion];

export const reglasLogin = [
  reglaEmail(),
  body("password")
    .notEmpty().withMessage("La contraseña es obligatoria")
    .isLength({ min: 8, max: 18 }).withMessage("La contraseña debe tener entre 8 y 18 caracteres"),
  resultadoValidacion,
];

export const reglasVerificar = [
  reglaEmail(),
  body("codigo")
    .trim()
    .notEmpty().withMessage("El código es obligatorio")
    .isLength({ min: 6, max: 6 }).withMessage("El código debe tener 6 dígitos")
    .isNumeric().withMessage("El código debe ser numérico"),
  resultadoValidacion,
];

export const reglasReenviar = [reglaEmail(), resultadoValidacion];
