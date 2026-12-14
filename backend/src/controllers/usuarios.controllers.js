import Usuario from "../models/usuario.js";
import { enviarCorreo } from "../utils/mailer.js";
import { templateContactoCliente, templateContactoRestaurante } from "../utils/htmlTemplates.js";

const CAMPOS_OCULTOS = "-password -verificationCode -verificationExpires";

const resumirUsuario = (u) => ({
  _id: u._id,
  nombre: u.nombre,
  email: u.email,
  rol: u.rol,
  estado: u.estado,
  isVerified: u.isVerified,
  cantidadPedidos: u.cantidadPedidos,
});

const resolverObjetivo = async (req, res, accion) => {
  if (req.user.id === req.params.id) {
    res.status(400).json({ mensaje: `No puedes ${accion} tu propia cuenta de administrador` });
    return null;
  }
  const objetivo = await Usuario.findById(req.params.id);
  if (!objetivo) {
    res.status(404).json({ mensaje: "Usuario no encontrado" });
    return null;
  }
  if (objetivo.rol === "admin") {
    res.status(403).json({ mensaje: "Las cuentas de administrador están protegidas" });
    return null;
  }
  return objetivo;
};

export const obtenerPerfil = async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.user.id).select(CAMPOS_OCULTOS);
    if (!usuario) return res.status(404).json({ mensaje: "Usuario no encontrado" });
    res.status(200).json(usuario);
  } catch (error) {
    console.error("Error al obtener perfil:", error);
    res.status(500).json({ mensaje: "Error al obtener perfil" });
  }
};

export const actualizarPerfil = async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.user.id);
    if (!usuario) return res.status(404).json({ mensaje: "Usuario no encontrado" });
    usuario.nombre = req.body.nombre.trim();
    if (req.body.password) usuario.password = req.body.password;
    await usuario.save({ validateModifiedOnly: true });
    res.status(200).json({
      mensaje: "Datos de cuenta actualizados correctamente",
      usuario: resumirUsuario(usuario),
    });
  } catch (error) {
    console.error("Error al actualizar perfil:", error);
    res.status(500).json({ mensaje: "Error al actualizar tu perfil" });
  }
};

export const listarUsuarios = async (_req, res) => {
  try {
    const usuarios = await Usuario.find().select(CAMPOS_OCULTOS).sort({ createdAt: -1 });
    res.status(200).json(usuarios);
  } catch (error) {
    console.error("Error al listar usuarios:", error);
    res.status(500).json({ mensaje: "Error al listar usuarios" });
  }
};

export const crearUsuarioAdmin = async (req, res) => {
  try {
    const { nombre, email, password, rol = "cliente", estado = "activo" } = req.body;
    if (await Usuario.findOne({ email })) {
      return res.status(409).json({ mensaje: "El email ya está registrado" });
    }
    const u = await Usuario.create({ nombre, email, password, rol, estado, isVerified: true });
    res.status(201).json({ mensaje: "Usuario dado de alta correctamente", usuario: resumirUsuario(u) });
  } catch (error) {
    console.error("Error al dar de alta usuario:", error);
    res.status(500).json({ mensaje: "Error al dar de alta el usuario" });
  }
};

export const cambiarEstadoUsuario = async (req, res) => {
  try {
    const objetivo = await resolverObjetivo(req, res, "inactivar");
    if (!objetivo) return;
    objetivo.estado = req.body.estado;
    await objetivo.save({ validateModifiedOnly: true });
    const verbo = objetivo.estado === "inactivo" ? "inactivado" : "reactivado";
    res.status(200).json({
      mensaje: `Usuario "${objetivo.nombre}" ${verbo} correctamente`,
      usuario: resumirUsuario(objetivo),
    });
  } catch (error) {
    console.error("Error al cambiar estado de usuario:", error);
    res.status(500).json({ mensaje: "Error al actualizar el estado del usuario" });
  }
};

export const borrarUsuario = async (req, res) => {
  try {
    const objetivo = await resolverObjetivo(req, res, "eliminar");
    if (!objetivo) return;
    await Usuario.findByIdAndDelete(req.params.id);
    res.status(200).json({ mensaje: "Usuario eliminado correctamente" });
  } catch (error) {
    console.error("Error al eliminar usuario:", error);
    res.status(500).json({ mensaje: "Error al eliminar usuario" });
  }
};

export const enviarContacto = async (req, res) => {
  try {
    const { nombre, email, mensaje } = req.body;
    const correoRestaurante = process.env.RESTAURANT_EMAIL || "contacto@paracompartirydisfrutar.com";
    await Promise.all([
      enviarCorreo({
        to: email,
        subject: "Recibimos tu consulta — Para compartir y disfrutar",
        html: templateContactoCliente({ nombre, mensaje }),
      }),
      enviarCorreo({
        to: correoRestaurante,
        subject: `Nueva consulta web de ${nombre}`,
        html: templateContactoRestaurante({ nombre, email, mensaje }),
      }),
    ]);
    res.status(200).json({
      mensaje: "Consulta enviada correctamente. Te enviamos una confirmación por correo.",
    });
  } catch (error) {
    console.error("Error al enviar consulta de contacto:", error);
    res.status(500).json({ mensaje: "Error al enviar la consulta" });
  }
};
