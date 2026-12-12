import { Router } from "express";
import { login, logout, registrarUsuario, solicitarNuevoCodigo, verificarRegistro } from "../controllers/auth.controllers.js";
import {
  actualizarPerfil,
  borrarUsuario,
  cambiarEstadoUsuario,
  crearUsuarioAdmin,
  enviarContacto,
  listarUsuarios,
  obtenerPerfil,
} from "../controllers/usuarios.controllers.js";
import { autenticador, esAdmin } from "../middleware/autenticador.js";
import { reglasLogin, reglasReenviar, reglasRegistro, reglasVerificar } from "../middleware/validarAuth.js";
import {
  reglasActualizarPerfil,
  reglasAltaUsuarioAdmin,
  reglasContacto,
  reglasEstadoUsuario,
  validarUsuarioID,
} from "../middleware/validarUsuario.js";

const router = Router();

router.post("/registro", reglasRegistro, registrarUsuario);
router.post("/verificar", reglasVerificar, verificarRegistro);
router.post("/nuevo-codigo", reglasReenviar, solicitarNuevoCodigo);
router.post("/login", reglasLogin, login);
router.post("/logout", logout);
router.post("/contacto", reglasContacto, enviarContacto);

router
  .route("/perfil")
  .get(autenticador, obtenerPerfil)
  .put(autenticador, reglasActualizarPerfil, actualizarPerfil);

router
  .route("/")
  .get(autenticador, esAdmin, listarUsuarios)
  .post(autenticador, esAdmin, reglasAltaUsuarioAdmin, crearUsuarioAdmin);

router.patch("/:id/estado", autenticador, esAdmin, validarUsuarioID, reglasEstadoUsuario, cambiarEstadoUsuario);
router.delete("/:id", autenticador, esAdmin, validarUsuarioID, borrarUsuario);

export default router;
