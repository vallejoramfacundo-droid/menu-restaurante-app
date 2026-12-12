import { body, param, query } from "express-validator";
import resultadoValidacion from "./resultadoValidacion.js";

export const validarIdCategoria = [
  param("id").isMongoId().withMessage("El id de categoría no es un ObjectId válido"),
  resultadoValidacion,
];

export const validarListarCategorias = [
  query("estado")
    .optional()
    .isIn(["activa", "inactiva"])
    .withMessage('El filtro de estado debe ser "activa" o "inactiva"'),
  query("todas")
    .optional()
    .isIn(["true", "false"])
    .withMessage('El parámetro "todas" debe ser "true" o "false"'),
  resultadoValidacion,
];

export const validarCrearCategoria = [
  body("nombre")
    .trim()
    .notEmpty()
    .withMessage("El nombre es obligatorio")
    .isLength({ min: 2, max: 60 })
    .withMessage("El nombre debe tener entre 2 y 60 caracteres"),
  body("estado")
    .optional()
    .isIn(["activa", "inactiva"])
    .withMessage('El estado debe ser "activa" o "inactiva"'),
  resultadoValidacion,
];

export const validarActualizarCategoria = [
  param("id").isMongoId().withMessage("El id de categoría no es un ObjectId válido"),
  body("nombre")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("El nombre no puede estar vacío")
    .isLength({ min: 2, max: 60 })
    .withMessage("El nombre debe tener entre 2 y 60 caracteres"),
  body("estado")
    .optional()
    .isIn(["activa", "inactiva"])
    .withMessage('El estado debe ser "activa" o "inactiva"'),
  resultadoValidacion,
];

export const validarCambioEstado = [
  param("id").isMongoId().withMessage("El id de categoría no es un ObjectId válido"),
  body("estado")
    .optional()
    .isIn(["activa", "inactiva"])
    .withMessage('El estado debe ser "activa" o "inactiva"'),
  resultadoValidacion,
];
