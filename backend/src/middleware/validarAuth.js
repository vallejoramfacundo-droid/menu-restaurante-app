import { body } from "express-validator";
import resultadoValidacion from "./resultadoValidacion.js";

export const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const REGEX_PASSWORD = /^.{4,60}$/;

const reglaEmail = () =>
  body("email")
    .isString().withMessage("El correo electrónico es obligatorio")
    .trim()
    .notEmpty().withMessage("El correo electrónico es obligatorio")
    .isLength({ max: 120 }).withMessage("El correo electrónico no puede superar los 120 caracteres")
    .matches(REGEX_EMAIL).withMessage("Ingresá un correo electrónico válido")
    .isEmail().withMessage("Ingresá un correo electrónico válido")
    .toLowerCase();

export const reglasBaseRegistro = [
  body("nombre")
    .isString().withMessage("El nombre completo es obligatorio")
    .trim()
    .notEmpty().withMessage("El nombre completo es obligatorio")
    .isLength({ min: 3, max: 100 }).withMessage("El nombre debe tener entre 3 y 100 caracteres"),
  reglaEmail(),
  body("password")
    .isString().withMessage("La contraseña es obligatoria")
    .trim()
    .notEmpty().withMessage("La contraseña es obligatoria")
    .isLength({ min: 4, max: 60 }).withMessage("La contraseña debe tener entre 4 y 60 caracteres"),
];

export const reglasRegistro = [...reglasBaseRegistro, resultadoValidacion];

export const reglasLogin = [
  reglaEmail(),
  body("password")
    .isString().withMessage("La contraseña es obligatoria")
    .trim()
    .notEmpty().withMessage("La contraseña es obligatoria"),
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
