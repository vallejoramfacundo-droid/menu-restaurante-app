const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

function buildQuery(params = {}) {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  }
  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
}

async function request(path, options = {}) {
  const { body, headers, ...rest } = options;
  const config = {
    ...rest,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {})
  };

  const res = await fetch(`${API_URL}${path}`, config);
  const contentType = res.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await res.json()
    : null;

  if (!res.ok) {
    const error = new Error(
      data?.mensaje || data?.detalle || `Error HTTP ${res.status}`
    );
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

// Categorías (/api/categorias)
export function getCategorias(filtros = {}) {
  return request(`/categorias${buildQuery(filtros)}`);
}

export function getCategoriaById(id) {
  return request(`/categorias/${id}`);
}

export function createCategoria(categoria) {
  return request("/categorias", {
    method: "POST",
    body: categoria
  });
}

export function updateCategoria(id, categoria) {
  return request(`/categorias/${id}`, {
    method: "PUT",
    body: categoria
  });
}

export function deleteCategoria(id) {
  return request(`/categorias/${id}`, {
    method: "DELETE"
  });
}

// Menú / Platos (/api/menu)
export function getMenu(filtros = {}) {
  return request(`/menu${buildQuery(filtros)}`);
}

export const getMenus = getMenu;

export function getMenuById(id) {
  return request(`/menu/${id}`);
}

export function createMenu(plato) {
  return request("/menu", {
    method: "POST",
    body: plato
  });
}

export function updateMenu(id, plato) {
  return request(`/menu/${id}`, {
    method: "PUT",
    body: plato
  });
}

export function deleteMenu(id) {
  return request(`/menu/${id}`, {
    method: "DELETE"
  });
}
