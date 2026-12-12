import jwt from "jsonwebtoken";
import Usuario from "../models/usuario.js";

export const autenticador = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) {
      return res
        .status(401)
        .json({ mensaje: "Acceso no autorizado: falta el token" });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const usuario = await Usuario.findById(decoded.id).select("rol estado");
    if (!usuario) {
      return res.status(401).json({ mensaje: "Sesión inválida" });
    }
    if (usuario.estado !== "activo") {
      return res
        .status(403)
        .json({ mensaje: "Tu cuenta se encuentra inactiva" });
    }
    req.user = { id: decoded.id, rol: usuario.rol };
    next();
  } catch {
    return res.status(401).json({ mensaje: "Token inválido o expirado" });
  }
};

export const esAdmin = (req, res, next) => {
  if (!req.user || req.user.rol !== "admin") {
    return res
      .status(403)
      .json({ mensaje: "Acceso denegado: se requiere rol de administrador" });
  }
  next();
};

export const soloCliente = (req, res, next) => {
  if (!req.user || req.user.rol === "admin") {
    return res.status(403).json({
      mensaje: "Las cuentas de administrador no pueden realizar pedidos",
    });
  }
  next();
};
