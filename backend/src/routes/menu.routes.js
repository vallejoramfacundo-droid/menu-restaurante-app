import { Router } from "express";
import { obtenerMenus, crearMenu } from "../controllers/menu.controller.js";

const router = Router();

router.get("/", obtenerMenus);
router.post("/", crearMenu);

export default router;
