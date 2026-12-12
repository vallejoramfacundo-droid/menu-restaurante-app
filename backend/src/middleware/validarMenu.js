import { body, param } from "express-validator";
import Menu from "../models/menu.js";
import resultadoValidacion from "./resultadoValidacion.js";

const REGEX_URL_IMAGEN =
  /^https?:\/\/(?:[-A-Za-z0-9]+\.)+[A-Za-z0-9]{2,}(?:\/[^\s]*)?\.(?:jpg|jpeg|png|webp|avif|svg)(?:\?.*)?$/i;
const ESTADOS_MENU = ["disponible", "no_disponible"];

export const reglasMenu = [
  body("nombre")
    .trim()
    .notEmpty().withMessage("El nombre del menú es obligatorio")
    .isString()
    .isLength({ min: 3, max: 100 }).withMessage("El nombre debe tener entre 3 y 100 caracteres")
    .custom(async (valor, { req }) => {
      const existente = await Menu.findOne({ nombre: valor });
      if (existente && existente._id.toString() !== req.params?.id) {
        throw new Error("Ya existe un menú con ese nombre");
      }
      return true;
    }),
  body("precio")
    .notEmpty().withMessage("El precio es obligatorio")
    .isNumeric().withMessage("El precio debe ser numérico")
    .isFloat({ min: 50, max: 1000000 }).withMessage("El precio debe estar entre $50 y $1.000.000"),
  body("categoria")
    .trim()
    .notEmpty().withMessage("La categoría es obligatoria")
    .isLength({ min: 2, max: 60 }).withMessage("La categoría debe tener entre 2 y 60 caracteres"),
  body("detalle")
    .trim()
    .notEmpty().withMessage("El detalle del menú es obligatorio")
    .isLength({ min: 10, max: 500 }).withMessage("El detalle debe tener entre 10 y 500 caracteres"),
  body("estado")
    .optional({ values: "falsy" })
    .isIn(ESTADOS_MENU).withMessage("El estado debe ser 'disponible' o 'no_disponible'"),
  body("imagen")
    .optional({ values: "falsy" })
    .isString()
    .matches(REGEX_URL_IMAGEN)
    .withMessage("La imagen debe ser una URL válida terminada en jpg, jpeg, png, webp, avif o svg"),
  resultadoValidacion,
];

export const reglasEstadoMenu = [
  body("estado")
    .notEmpty().withMessage("El estado es obligatorio")
    .isIn(ESTADOS_MENU).withMessage("El estado debe ser 'disponible' o 'no_disponible'"),
  resultadoValidacion,
];

export const validarID = [
  param("id").isMongoId().withMessage("El id no tiene un formato válido de MongoDB"),
  resultadoValidacion,
];
