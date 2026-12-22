import { Router } from "express";
import {
  cancelarMiPedido,
  cambiarEstadoPedido,
  crearPedido,
  listarMisPedidos,
  listarPedidosAdmin,
  obtenerConfigPago,
  obtenerPedidoPorId,
  pagarPedido,
  recibirWebhookMP,
  verificarPagoPedido,
} from "../controllers/pedidos.controllers.js";
import { autenticador, esAdmin } from "../middleware/autenticador.js";
import {
  reglasCrearPedido,
  reglasEstadoPedido,
  validarIdPedido,
  validarListarPedidos,
} from "../middleware/validarPedido.js";

const router = Router();

router.get("/config-pago", obtenerConfigPago);
router.post("/webhook", recibirWebhookMP);
router.get("/mios", autenticador, listarMisPedidos);
router.get("/", autenticador, esAdmin, validarListarPedidos, listarPedidosAdmin);
router.get("/:id/verificar-pago", autenticador, validarIdPedido, verificarPagoPedido);
router.get("/:id", autenticador, validarIdPedido, obtenerPedidoPorId);
router.post("/", autenticador, reglasCrearPedido, crearPedido);
router.post("/:id/pagar", autenticador, validarIdPedido, pagarPedido);
router.patch(
  "/:id/estado",
  autenticador,
  esAdmin,
  reglasEstadoPedido,
  cambiarEstadoPedido
);
router.patch("/:id/cancelar", autenticador, validarIdPedido, cancelarMiPedido);

export default router;
