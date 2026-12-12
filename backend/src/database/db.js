import mongoose from "mongoose";

export const conectarDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("Falta definir MONGO_URI en el archivo .env");
  }
  await mongoose.connect(process.env.MONGO_URI);
  console.info("Conexión con MongoDB exitosa");
};
