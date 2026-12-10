import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { conectarDB } from "./config/db.js";
import { sembrarDatosIniciales } from "./seed.js";
import categoriaRoutes from "./routes/categoria.routes.js";
import menuRoutes from "./routes/menu.routes.js";

dotenv.config();

const app = express();
let modoBaseDatos = "mongodb";

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    servicio: "menu-restaurante-api",
    modoBaseDatos
  });
});

app.use("/api/categorias", categoriaRoutes);
app.use("/api/menu", menuRoutes);

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res
      .status(400)
      .json({ mensaje: "JSON inválido en el cuerpo de la solicitud" });
  }
  return res.status(500).json({ mensaje: "Error interno del servidor" });
});

app.use((req, res) => {
  res.status(404).json({ mensaje: "Ruta no encontrada" });
});

const PORT = process.env.PORT || 4000;

const iniciarServidor = async () => {
  const { modoMemoria } = await conectarDB();
  modoBaseDatos = modoMemoria ? "memoria" : "mongodb";

  if (modoMemoria) {
    const { categorias, platos } = await sembrarDatosIniciales();
    console.log(
      `Seed automático en memoria completado: ${categorias} categorías y ${platos} platos cargados.`
    );
  }

  app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
  });
};

iniciarServidor();
