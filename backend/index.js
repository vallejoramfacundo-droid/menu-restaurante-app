import Server from "./src/server/config.js";
import router from "./src/routes/index.routes.js";
import { conectarDB } from "./src/database/db.js";
import Categoria from "./src/models/categoria.js";
import Menu from "./src/models/menu.js";
import { categoriasIniciales, menusIniciales } from "./src/database/datosIniciales.js";

const sincronizarCartaBase = async () => {
  const insertarSinDuplicar = (Modelo, datos) =>
    Modelo.bulkWrite(
      datos.map((doc) => ({
        updateOne: {
          filter: { nombre: doc.nombre },
          update: { $setOnInsert: doc },
          upsert: true,
        },
      }))
    );

  const [cats, menus] = await Promise.all([
    insertarSinDuplicar(Categoria, categoriasIniciales),
    insertarSinDuplicar(Menu, menusIniciales),
  ]);
  if (cats.upsertedCount || menus.upsertedCount) {
    console.log(
      `Carta base sincronizada: +${cats.upsertedCount} categorías, +${menus.upsertedCount} platos`,
    );
  }
};

const server = new Server();
server.app.use("/api", router);

try {
  if (!process.env.JWT_SECRET) {
    throw new Error("Falta definir JWT_SECRET en el archivo .env");
  }
  await conectarDB();
  await sincronizarCartaBase().catch((err) =>
    console.warn("Aviso al sincronizar carta base:", err.message),
  );
  server.listen();
} catch (error) {
  console.error("No se pudo iniciar el servidor:", error.message);
  process.exitCode = 1;
}
