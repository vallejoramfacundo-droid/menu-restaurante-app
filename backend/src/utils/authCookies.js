import jwt from "jsonwebtoken";

export const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "produccion",
  sameSite: process.env.NODE_ENV === "produccion" ? "none" : "strict",
  maxAge: 3600000, // 1 hora
});

export const firmarToken = (usuario) =>
  jwt.sign(
    { id: usuario._id, rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
