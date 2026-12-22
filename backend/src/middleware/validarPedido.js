import { body, param, query } from "express-validator";
import resultadoValidacion from "./resultadoValidacion.js";

const ESTADOS_PEDIDO = ["pendiente", "pagado", "realizado", "cancelado"];

export const validarIdPedido = [
  param("id").isMongoId().withMessage("El id del pedido no es un ObjectId válido"),
  resultadoValidacion,
];

export const validarListarPedidos = [
  query("estado")
    .optional()
    .isIn(ESTADOS_PEDIDO)
    .withMessage('El estado debe ser "pendiente", "pagado", "realizado" o "cancelado"'),
  resultadoValidacion,
];

export const reglasCrearPedido = [
  body("menus")
    .isArray({ min: 1 })
    .withMessage("El pedido debe incluir al menos un plato"),
  body("menus.*.menu")
    .isMongoId()
    .withMessage("Cada plato debe tener un identificador válido"),
  body("menus.*.cantidad")
    .isInt({ min: 1, max: 50 })
    .withMessage("La cantidad por plato debe ser un entero entre 1 y 50"),
  body("mesa")
    .optional({ values: "null" })
    .isInt({ min: 1, max: 50 })
    .withMessage("El número de mesa debe estar entre 1 y 50"),
  body("notas")
    .optional({ values: "falsy" })
    .isString()
    .trim()
    .isLength({ max: 300 })
    .withMessage("Las notas no pueden superar los 300 caracteres"),
  resultadoValidacion,
];

export const reglasEstadoPedido = [
  param("id").isMongoId().withMessage("El id del pedido no es un ObjectId válido"),
  body("estado")
    .notEmpty()
    .withMessage("El estado es obligatorio")
    .isIn(ESTADOS_PEDIDO)
    .withMessage('El estado debe ser "pendiente", "pagado", "realizado" o "cancelado"'),
  resultadoValidacion,
];
