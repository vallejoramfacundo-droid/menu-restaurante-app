const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export async function getMenus() {
  const res = await fetch(\\/menus\);
  if (!res.ok) throw new Error("No se pudo cargar el menú");
  return res.json();
}
