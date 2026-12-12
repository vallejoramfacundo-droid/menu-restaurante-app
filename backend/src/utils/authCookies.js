import jwt from "jsonwebtoken";

const esProduccion = () =>
  ["production", "produccion"].includes(
    (process.env.NODE_ENV || "").trim().toLowerCase()
  );

export const cookieOptions = () => {
  const prod = esProduccion();
  return {
    httpOnly: true,
    secure: prod,
    sameSite: prod ? "none" : "lax",
    path: "/",
    maxAge: 3600000, // 1 hora
  };
};

export const firmarToken = (usuario) =>
  jwt.sign(
    { id: usuario._id, rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
