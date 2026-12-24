export const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PASSWORD_MIN_LENGTH = 4;
export const PASSWORD_MAX_LENGTH = 60;
export const REGEX_PASSWORD = /^.{4,60}$/;
export const MENSAJE_PASSWORD = "La contraseña debe tener entre 4 y 60 caracteres";
export const REGEX_URL_IMAGEN =
  /^https?:\/\/(?:[-A-Za-z0-9]+\.)+[A-Za-z0-9]{2,}(?:\/[^\s]*)?\.(?:jpg|jpeg|png|webp|avif|svg)(?:\?.*)?$/i;
export const TIPOS_IMAGEN_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];
export const MAX_BYTES_IMAGEN = 2 * 1024 * 1024;
export const ETIQUETAS_MENU = ["Vegetariano", "Vegano", "Sin TACC", "Picante", "Recomendado del Chef"];
