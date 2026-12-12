import { Router } from "express";
import {
  listarCategorias,
  obtenerCategoriaPorId,
  crearCategoria,
  actualizarCategoria,
  cambiarEstadoCategoria,
  eliminarCategoria,
} from "../controllers/categorias.controllers.js";
import { autenticador, esAdmin } from "../middleware/autenticador.js";
import {
  validarIdCategoria,
  validarListarCategorias,
  validarCrearCategoria,
  validarActualizarCategoria,
  validarCambioEstado,
} from "../middleware/validarCategoria.js";

const router = Router();

router.get("/", validarListarCategorias, listarCategorias);
router.get("/:id", validarIdCategoria, obtenerCategoriaPorId);
router.post("/", autenticador, esAdmin, validarCrearCategoria, crearCategoria);
router.put("/:id", autenticador, esAdmin, validarActualizarCategoria, actualizarCategoria);
router.patch("/:id/estado", autenticador, esAdmin, validarCambioEstado, cambiarEstadoCategoria);
router.delete("/:id", autenticador, esAdmin, validarIdCategoria, eliminarCategoria);

export default router;
