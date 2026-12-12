import Server from "./src/server/config.js";
import router from "./src/routes/index.routes.js";
import { conectarDB } from "./src/database/db.js";

const server = new Server();
server.app.use("/api", router);

try {
  if (!process.env.JWT_SECRET) {
    throw new Error("Falta definir JWT_SECRET en el archivo .env");
  }
  await conectarDB();
  server.listen();
} catch (error) {
  console.error("No se pudo iniciar el servidor:", error.message);
  process.exitCode = 1;
}
