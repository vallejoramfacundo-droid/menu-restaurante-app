import bcrypt from "bcryptjs";
import Usuario from "../models/usuario.js";
import { enviarCorreo } from "../utils/mailer.js";
import { cookieOptions, firmarToken } from "../utils/authCookies.js";
import { templateVerificacion } from "../utils/htmlTemplates.js";

const generarCodigo = () => ({
  codigo: String(Math.floor(100000 + Math.random() * 900000)),
  expira: new Date(Date.now() + 15 * 60 * 1000),
});

export const registrarUsuario = async (req, res) => {
  try {
    const nombre = String(req.body.nombre || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "").trim();

    if (await Usuario.findOne({ email })) {
      return res.status(409).json({ mensaje: "El correo electrónico ya está registrado" });
    }
    const u = await Usuario.create({
      nombre,
      email,
      password,
      rol: "cliente",
      estado: "activo",
      isVerified: true,
    });
    res.cookie("token", firmarToken(u), cookieOptions());
    res.status(201).json({
      mensaje: "¡Cuenta creada con éxito! Ya podés recorrer la carta y hacer pedidos.",
      usuario: {
        _id: u._id,
        nombre: u.nombre,
        email: u.email,
        rol: u.rol,
        estado: u.estado,
        cantidadPedidos: u.cantidadPedidos,
      },
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ mensaje: "El correo electrónico ya está registrado" });
    }
    if (error?.name === "ValidationError") {
      const detalles = Object.values(error.errors || {}).map((e) => e.message);
      return res.status(400).json({
        mensaje: detalles[0] || "Los datos ingresados no son válidos",
        errores: detalles.map((msg) => ({ msg })),
      });
    }
    console.error("Error al registrar usuario:", error);
    res.status(500).json({
      mensaje: "Error interno del servidor al registrar usuario. Intentá nuevamente.",
    });
  }
};

export const verificarRegistro = async (req, res) => {
  try {
    const { email, codigo } = req.body;
    const u = await Usuario.findOne({ email });
    if (!u) return res.status(404).json({ mensaje: "Usuario no encontrado" });
    if (u.isVerified) return res.status(400).json({ mensaje: "La cuenta ya fue verificada" });
    if (new Date() > u.verificationExpires) return res.status(400).json({ mensaje: "Código expirado, solicita uno nuevo" });
    if (u.verificationCode !== codigo) return res.status(400).json({ mensaje: "Código incorrecto" });

    await Usuario.findByIdAndUpdate(u._id, {
      $set: { isVerified: true },
      $unset: { verificationCode: 1, verificationExpires: 1 },
    });
    res.status(200).json({ mensaje: "Cuenta verificada con éxito, ya puedes iniciar sesión" });
  } catch (error) {
    console.error("Error al verificar cuenta:", error);
    res.status(500).json({ mensaje: "Error al verificar la cuenta" });
  }
};

export const solicitarNuevoCodigo = async (req, res) => {
  try {
    const u = await Usuario.findOne({ email: req.body.email });
    if (!u) return res.status(404).json({ mensaje: "Usuario no encontrado" });
    if (u.isVerified) return res.status(400).json({ mensaje: "La cuenta ya fue verificada" });

    const { codigo, expira } = generarCodigo();
    await Usuario.findByIdAndUpdate(u._id, { $set: { verificationCode: codigo, verificationExpires: expira } });
    const mail = await enviarCorreo({
      to: u.email,
      subject: "Nuevo código de verificación — Para compartir y disfrutar",
      html: templateVerificacion({ nombre: u.nombre, codigo, esReenvio: true }),
    });
    if (mail?.skipped) console.info(`[Nuevo código local] ${u.email} -> ${codigo}`);
    res.status(200).json({ mensaje: "Nuevo código enviado. Revisa tu email" });
  } catch (error) {
    console.error("Error al reenviar código:", error);
    res.status(500).json({ mensaje: "Error al reenviar código" });
  }
};

export const login = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "").trim();
    let u = await Usuario.findOne({ email });

    if (!u) {
      if (typeof password !== "string" || password.length < 4 || password.length > 60) {
        return res.status(400).json({ mensaje: "La contraseña debe tener entre 4 y 60 caracteres" });
      }
      const baseNombre = email.split("@")[0].replace(/[._-]+/g, " ").trim();
      const nombreDerivado = baseNombre.length >= 3 ? baseNombre.slice(0, 100) : `Cliente ${baseNombre || "nuevo"}`;
      u = await Usuario.create({
        nombre: nombreDerivado,
        email,
        password,
        rol: "cliente",
        estado: "activo",
        isVerified: true,
      });
    } else {
      if (!(await bcrypt.compare(password, u.password))) {
        return res.status(401).json({ mensaje: "Correo o contraseña incorrectos" });
      }
      if (u.estado !== "activo") {
        return res.status(403).json({ mensaje: "Cuenta inactiva. Contactá al administrador" });
      }
      if (!u.isVerified) {
        await Usuario.findByIdAndUpdate(u._id, {
          $set: { isVerified: true },
          $unset: { verificationCode: 1, verificationExpires: 1 },
        });
      }
    }

    res.cookie("token", firmarToken(u), cookieOptions());
    res.status(200).json({
      mensaje: "Login exitoso",
      usuario: { _id: u._id, nombre: u.nombre, email: u.email, rol: u.rol, estado: u.estado, cantidadPedidos: u.cantidadPedidos },
    });
  } catch (error) {
    console.error("Error al iniciar sesión:", error);
    res.status(500).json({ mensaje: "Error al iniciar sesión" });
  }
};

export const logout = (_req, res) => {
  const { maxAge: _maxAge, ...clearOpts } = cookieOptions();
  res.clearCookie("token", clearOpts);
  res.status(200).json({ mensaje: "Sesión cerrada con éxito" });
};
