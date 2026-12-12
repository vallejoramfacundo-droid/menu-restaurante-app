import { Router } from "express";
import {
  cancelarMiPedido,
  cambiarEstadoPedido,
  crearPedido,
  listarMisPedidos,
  listarPedidosAdmin,
  obtenerPedidoPorId,
} from "../controllers/pedidos.controllers.js";
import { autenticador, esAdmin, soloCliente } from "../middleware/autenticador.js";
import {
  reglasCrearPedido,
  reglasEstadoPedido,
  validarIdPedido,
  validarListarPedidos,
} from "../middleware/validarPedido.js";

const router = Router();

router.get("/mios", autenticador, listarMisPedidos);
router.get("/", autenticador, esAdmin, validarListarPedidos, listarPedidosAdmin);
router.get("/:id", autenticador, validarIdPedido, obtenerPedidoPorId);
router.post("/", autenticador, soloCliente, reglasCrearPedido, crearPedido);
router.patch(
  "/:id/estado",
  autenticador,
  esAdmin,
  reglasEstadoPedido,
  cambiarEstadoPedido
);
router.patch("/:id/cancelar", autenticador, validarIdPedido, cancelarMiPedido);

export default router;
