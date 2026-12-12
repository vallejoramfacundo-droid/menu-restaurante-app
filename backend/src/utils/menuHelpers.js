export const IMAGEN_POR_DEFECTO =
  "https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg";

const limpiar = (arr) => arr.map((v) => String(v).trim()).filter(Boolean);

export const normalizarLista = (valor) => {
  if (!valor) return [];
  if (Array.isArray(valor)) return limpiar(valor);
  if (typeof valor !== "string") return [];
  try {
    const parsed = JSON.parse(valor);
    return Array.isArray(parsed) ? limpiar(parsed) : [];
  } catch {
    return limpiar(valor.split(","));
  }
};

export const construirFiltroMenus = ({
  termino = "",
  categoria = "",
  etiqueta = "",
  soloDisponibles = "false",
} = {}) => {
  const query = {};
  if (termino.trim()) {
    const regex = { $regex: termino.trim(), $options: "i" };
    query.$or = [{ nombre: regex }, { detalle: regex }, { categoria: regex }];
  }
  if (categoria && categoria !== "Todas") query.categoria = categoria;
  if (etiqueta && etiqueta !== "Todas") query.etiquetas = etiqueta;
  if (soloDisponibles === "true") query.estado = "disponible";
  return query;
};

const ORDENES = {
  "precio-asc": { precio: 1 },
  "precio-desc": { precio: -1 },
  nombre: { nombre: 1 },
  populares: { vecesPedido: -1, nombre: 1 },
};

export const construirOrdenMenus = (orden = "destacados") =>
  ORDENES[orden] || { estado: 1, vecesPedido: -1, createdAt: -1 };
