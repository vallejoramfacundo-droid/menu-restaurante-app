import express from "express";
import morgan from "morgan";
import cors from "cors";
import cookieParser from "cookie-parser";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

class Server {
  constructor() {
    this.app = express();
    this.port = process.env.PORT || 3001;
    this.middlewares();
  }

  middlewares() {
    const allowedOrigins = process.env.CORS_ORIGINS
      ? process.env.CORS_ORIGINS.split(",")
          .map((o) => o.trim())
          .filter(Boolean)
      : ["http://localhost:5173"];

    this.app.use(
      cors({
        origin: (origin, callback) => {
          if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
          }
          return callback(new Error("Origen no permitido por CORS"));
        },
        credentials: true,
      })
    );
    this.app.use(morgan("dev"));
    this.app.use(express.json());
    this.app.use(cookieParser());

    const __dirname = dirname(fileURLToPath(import.meta.url));
    this.app.use(express.static(join(__dirname, "../../public")));
  }

  listen() {
    this.app.listen(this.port, () => {
      console.info(
        `Servidor La Brasa & Mesa activo en http://localhost:${this.port}`
      );
    });
  }
}

export default Server;
