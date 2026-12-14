const BOX =
  'style="font-family:sans-serif;background:#14110f;color:#faf6f0;padding:24px;border-radius:10px"';

export const escaparHtml = (t = "") =>
  String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const templateVerificacion = ({ nombre, codigo, esReenvio = false }) => {
  const n = escaparHtml(nombre);
  const titulo = esReenvio ? `Hola, ${n}` : `¡Registro exitoso, ${n}!`;
  const msg = esReenvio
    ? "Tu nuevo código de verificación (vence en 15 minutos) es:"
    : "Gracias por sumarte a <strong>Para compartir y disfrutar</strong>. Usá este código para activar tu cuenta (vence en 15 minutos):";
  return `<div ${BOX}><h2 style="color:#e07a5f">${titulo}</h2><p>${msg}</p><p style="font-size:28px;font-weight:bold;letter-spacing:4px;color:#f2cc8f">${escaparHtml(codigo)}</p></div>`;
};

export const templateContactoCliente = ({ nombre, mensaje }) =>
  `<div ${BOX}><h2 style="color:#e07a5f">¡Gracias por escribirnos, ${escaparHtml(nombre)}!</h2><p>Recibimos tu mensaje y te responderemos a la brevedad.</p><blockquote style="border-left:3px solid #e07a5f;padding-left:12px;color:#d6ccc2">${escaparHtml(mensaje)}</blockquote></div>`;

export const templateContactoRestaurante = ({ nombre, email, mensaje }) =>
  `<p><strong>Nombre:</strong> ${escaparHtml(nombre)}</p><p><strong>Email:</strong> ${escaparHtml(email)}</p><p><strong>Mensaje:</strong> ${escaparHtml(mensaje)}</p>`;
