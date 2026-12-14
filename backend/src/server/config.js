import express from "express";
import morgan from "morgan";
import cors from "cors";
import cookieParser from "cookie-parser";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const normalizarOrigen = (url = "") => url.trim().replace(/\/+$/, "");

class Server {
  constructor() {
    this.app = express();
    this.port = process.env.PORT || 3001;
    this.app.set("trust proxy", 1);
    this.middlewares();
  }

  middlewares() {
    const esProduccion = ["production", "produccion"].includes(
      (process.env.NODE_ENV || "").trim().toLowerCase()
    );

    const origenesEnv = (process.env.CORS_ORIGINS || "")
      .split(",")
      .map(normalizarOrigen)
      .filter(Boolean);

    if (process.env.CLIENT_URL) {
      origenesEnv.push(normalizarOrigen(process.env.CLIENT_URL));
    }

    const allowedOrigins = new Set(
      origenesEnv.length > 0 ? origenesEnv : ["http://localhost:5173"]
    );

    this.app.use(
      cors({
        origin: (origin, callback) => {
          if (!origin || allowedOrigins.has(normalizarOrigen(origin))) {
            return callback(null, true);
          }
          return callback(null, false);
        },
        credentials: true,
      })
    );
    this.app.use(morgan(esProduccion ? "combined" : "dev"));
    this.app.use(express.json());
    this.app.use(cookieParser());

    const __dirname = dirname(fileURLToPath(import.meta.url));
    this.app.use(express.static(join(__dirname, "../../public")));
  }

  listen() {
    this.app.listen(this.port, () => {
      console.info(
        `Servidor Para compartir y disfrutar activo en http://localhost:${this.port}`
      );
    });
  }
}

export default Server;
