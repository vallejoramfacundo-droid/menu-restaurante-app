import { apiJson } from "./apiClient";

export const registrarUsuarioAPI = (datos) =>
  apiJson("/usuarios/registro", { method: "POST", body: datos, auth: true });

export const verificarCuentaAPI = (email, codigo) =>
  apiJson("/usuarios/verificar", { method: "POST", body: { email, codigo } });

export const reenviarCodigoAPI = (email) =>
  apiJson("/usuarios/nuevo-codigo", { method: "POST", body: { email } });

export const loginUsuarioAPI = (credenciales) =>
  apiJson("/usuarios/login", {
    method: "POST",
    body: credenciales,
    auth: true,
  });

export const logoutUsuarioAPI = () =>
  apiJson("/usuarios/logout", { method: "POST", auth: true });

export const obtenerPerfilAPI = () =>
  apiJson("/usuarios/perfil", { auth: true });

export const actualizarPerfilAPI = (datos) =>
  apiJson("/usuarios/perfil", { method: "PUT", body: datos, auth: true });

export const enviarContactoAPI = (datos) =>
  apiJson("/usuarios/contacto", { method: "POST", body: datos });

export const listarUsuariosAdminAPI = ({ signal } = {}) =>
  apiJson("/usuarios", { auth: true, signal });

export const crearUsuarioAdminAPI = (datos) =>
  apiJson("/usuarios", { method: "POST", body: datos, auth: true });

export const cambiarEstadoUsuarioAPI = (id, estado) =>
  apiJson(`/usuarios/${id}/estado`, {
    method: "PATCH",
    body: { estado },
    auth: true,
  });

export const borrarUsuarioAPI = (id) =>
  apiJson(`/usuarios/${id}`, { method: "DELETE", auth: true });
