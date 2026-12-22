import { Router } from "express";
import usuariosRouter from "./usuarios.routes.js";
import categoriasRouter from "./categorias.routes.js";
import menusRouter from "./menus.routes.js";
import pedidosRouter from "./pedidos.routes.js";
import { obtenerConfigPago, recibirWebhookMP } from "../controllers/pedidos.controllers.js";

const router = Router();

router.get("/health", (_req, res) =>
  res.status(200).json({ ok: true, servicio: "Para compartir y disfrutar" })
);
router.get("/config/pagos", obtenerConfigPago);
router.use("/usuarios", usuariosRouter);
router.use("/categorias", categoriasRouter);
router.use("/menus", menusRouter);
router.use("/pedidos", pedidosRouter);
router.post("/webhooks/mercadopago", recibirWebhookMP);

export default router;
