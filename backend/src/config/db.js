import mongoose from "mongoose";

let memoryServer = null;
let cierreRegistrado = false;

const registrarCierreMemoria = () => {
  if (cierreRegistrado) return;
  cierreRegistrado = true;

  const detener = async () => {
    try {
      await mongoose.disconnect();
      if (memoryServer) {
        await memoryServer.stop();
        memoryServer = null;
      }
    } finally {
      process.exit(0);
    }
  };

  process.once("SIGINT", detener);
  process.once("SIGTERM", detener);
};

const conectarEnMemoria = async () => {
  const { MongoMemoryServer } = await import("mongodb-memory-server");
  memoryServer = await MongoMemoryServer.create({
    instance: { launchTimeout: 30000 }
  });
  const memoryUri = memoryServer.getUri();
  await mongoose.connect(memoryUri);
  registrarCierreMemoria();
  console.log("MongoDB en memoria iniciado correctamente (modo desarrollo)");
  return { modoMemoria: true, uri: memoryUri };
};

export const conectarDB = async () => {
  const uri =
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/menu_restaurante";
  const forzarMemoria = process.env.USE_MEMORY_DB === "true";
  const esProduccion = process.env.NODE_ENV === "production";

  if (forzarMemoria) {
    try {
      return await conectarEnMemoria();
    } catch (error) {
      console.error(
        "Error al iniciar mongodb-memory-server:",
        error.message
      );
      process.exit(1);
    }
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    console.log("MongoDB conectado correctamente");
    return { modoMemoria: false, uri };
  } catch (error) {
    if (esProduccion) {
      console.error("Error al conectar a MongoDB:", error.message);
      process.exit(1);
    }

    console.warn(
      `No se pudo conectar a MongoDB (${error.message}). Iniciando respaldo automático con mongodb-memory-server...`
    );

    try {
      return await conectarEnMemoria();
    } catch (memError) {
      console.error(
        "Error al iniciar respaldo con mongodb-memory-server:",
        memError.message
      );
      process.exit(1);
    }
  }
};
