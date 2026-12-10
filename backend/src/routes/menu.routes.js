import { Router } from "express";
import {
  obtenerMenus,
  obtenerMenuPorId,
  crearMenu,
  actualizarMenu,
  eliminarMenu
} from "../controllers/menu.controller.js";

const router = Router();

router.get("/", obtenerMenus);
router.get("/:id", obtenerMenuPorId);
router.post("/", crearMenu);
router.put("/:id", actualizarMenu);
router.delete("/:id", eliminarMenu);

export default router;
