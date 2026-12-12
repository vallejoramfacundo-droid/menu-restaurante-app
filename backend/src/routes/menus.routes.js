import { Router } from "express";
import {
  listarMenus,
  obtenerMenuPorId,
  crearMenu,
  actualizarMenu,
  cambiarEstadoMenu,
  eliminarMenu,
  restaurarCarta,
} from "../controllers/menus.controllers.js";
import { autenticador, esAdmin } from "../middleware/autenticador.js";
import { manejarErroresMulter, subirImagen } from "../middleware/multer.js";
import {
  reglasEstadoMenu,
  reglasMenu,
  validarID,
} from "../middleware/validarMenu.js";

const router = Router();

router.get("/", listarMenus);
router.post("/restaurar-carta", autenticador, esAdmin, restaurarCarta);
router.get("/:id", validarID, obtenerMenuPorId);
router.post(
  "/",
  autenticador,
  esAdmin,
  subirImagen,
  manejarErroresMulter,
  reglasMenu,
  crearMenu
);
router.put(
  "/:id",
  autenticador,
  esAdmin,
  validarID,
  subirImagen,
  manejarErroresMulter,
  reglasMenu,
  actualizarMenu
);
router.patch(
  "/:id/estado",
  autenticador,
  esAdmin,
  validarID,
  reglasEstadoMenu,
  cambiarEstadoMenu
);
router.delete("/:id", autenticador, esAdmin, validarID, eliminarMenu);

export default router;
