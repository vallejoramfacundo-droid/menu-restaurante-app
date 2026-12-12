import { Router } from "express";
import usuariosRouter from "./usuarios.routes.js";
import categoriasRouter from "./categorias.routes.js";

const router = Router();

router.get("/health", (_req, res) =>
  res.status(200).json({ ok: true, servicio: "La Brasa & Mesa..." })
);
router.use("/usuarios", usuariosRouter);
router.use("/categorias", categoriasRouter);

export default router;
