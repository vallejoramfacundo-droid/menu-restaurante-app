import { apiJson } from "./apiClient";

export const crearPedidoAPI = (datos) =>
  apiJson("/pedidos", { method: "POST", body: datos, auth: true });

export const listarMisPedidosAPI = () =>
  apiJson("/pedidos/mios", { auth: true });

export const listarPedidosAdminAPI = (estado = "", { signal } = {}) =>
  apiJson(`/pedidos${estado ? `?estado=${encodeURIComponent(estado)}` : ""}`, {
    auth: true,
    signal,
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

export const pagarPedidoAPI = (id, datos = {}) =>
  apiJson(`/pedidos/${id}/pagar`, { method: "POST", body: datos, auth: true });

export const verificarPagoPedidoAPI = (id, { paymentId = "" } = {}) => {
  const qs = paymentId ? `?payment_id=${encodeURIComponent(paymentId)}` : "";
  return apiJson(`/pedidos/${id}/verificar-pago${qs}`, { auth: true });
};

export const obtenerConfigPagosAPI = () => apiJson("/config/pagos");

export const obtenerConfigPagoAPI = obtenerConfigPagosAPI;
