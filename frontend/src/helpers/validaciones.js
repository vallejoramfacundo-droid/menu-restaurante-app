export const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const REGEX_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,18}$/;
export const MENSAJE_PASSWORD =
  "Debe tener entre 8 y 18 caracteres, incluir mayúscula, minúscula, número y símbolo";
export const REGEX_URL_IMAGEN =
  /^https?:\/\/(?:[-A-Za-z0-9]+\.)+[A-Za-z0-9]{2,}(?:\/[^\s]*)?\.(?:jpg|jpeg|png|webp|avif|svg)(?:\?.*)?$/i;
export const TIPOS_IMAGEN_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];
export const MAX_BYTES_IMAGEN = 2 * 1024 * 1024;
export const ETIQUETAS_MENU = ["Vegetariano", "Vegano", "Sin TACC", "Picante", "Recomendado del Chef"];
