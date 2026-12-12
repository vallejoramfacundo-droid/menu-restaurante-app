import { apiJson } from "./apiClient";

export const crearPedidoAPI = (datos) =>
  apiJson("/pedidos", { method: "POST", body: datos, auth: true });

export const listarMisPedidosAPI = () =>
  apiJson("/pedidos/mios", { auth: true });

export const listarPedidosAdminAPI = (estado = "") =>
  apiJson(`/pedidos${estado ? `?estado=${encodeURIComponent(estado)}` : ""}`, {
    auth: true,
  });

export const obtenerPedidoPorIdAPI = (id) =>
  apiJson(`/pedidos/${id}`, { auth: true });

export const cambiarEstadoPedidoAPI = (id, estado) =>
  apiJson(`/pedidos/${id}/estado`, {
    method: "PATCH",
    body: { estado },
    auth: true,
  });

export const cancelarMiPedidoAPI = (id) =>
  apiJson(`/pedidos/${id}/cancelar`, { method: "PATCH", auth: true });
