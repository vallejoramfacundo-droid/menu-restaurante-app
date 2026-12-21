import { apiJson } from "./apiClient";

const construirQuery = (filtros = {}) => {
  const params = new URLSearchParams();
  Object.entries(filtros).forEach(([clave, valor]) => {
    if (valor !== undefined && valor !== null && valor !== "") {
      params.append(clave, String(valor));
    }
  });
  const query = params.toString();
  return query ? `?${query}` : "";
};

export const listarCategoriasAPI = ({ todas = false, signal } = {}) =>
  apiJson(`/categorias${todas ? "?todas=true" : ""}`, { signal });

export const crearCategoriaAPI = (datos) =>
  apiJson("/categorias", { method: "POST", body: datos, auth: true });

export const actualizarCategoriaAPI = (id, datos) =>
  apiJson(`/categorias/${id}`, { method: "PUT", body: datos, auth: true });

export const cambiarEstadoCategoriaAPI = (id, estado) =>
  apiJson(`/categorias/${id}/estado`, {
    method: "PATCH",
    body: estado ? { estado } : {},
    auth: true,
  });

export const eliminarCategoriaAPI = (id) =>
  apiJson(`/categorias/${id}`, { method: "DELETE", auth: true });

export const listarMenusAPI = (filtros = {}, { signal } = {}) =>
  apiJson(`/menus${construirQuery(filtros)}`, { signal });

export const obtenerMenuPorIdAPI = (id) =>
  apiJson(`/menus/${id}`, { auth: true });

export const cambiarEstadoMenuAPI = (id, estado) =>
  apiJson(`/menus/${id}/estado`, {
    method: "PATCH",
    body: { estado },
    auth: true,
  });

export const eliminarMenuAPI = (id) =>
  apiJson(`/menus/${id}`, { method: "DELETE", auth: true });

export const restaurarCartaAPI = () =>
  apiJson("/menus/restaurar-carta", { method: "POST", auth: true });
