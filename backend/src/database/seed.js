import mongoose from "mongoose";
import { conectarDB } from "./db.js";
import { categoriasIniciales, menusIniciales } from "./datosIniciales.js";
import Categoria from "../models/categoria.js";
import Menu from "../models/menu.js";
import Usuario from "../models/usuario.js";

const insertarSinDuplicar = (Modelo, datos) =>
  Modelo.bulkWrite(
    datos.map((doc) => ({
      updateOne: { filter: { nombre: doc.nombre }, update: { $setOnInsert: doc }, upsert: true },
    }))
  );

const crearUsuario = async (prefijo, rol) => {
  const { [`${prefijo}_NAME`]: nombre, [`${prefijo}_EMAIL`]: email, [`${prefijo}_PASSWORD`]: password } = process.env;
  if (!nombre || !email || !password) return console.info(`${prefijo}_* no definido: se omite el usuario ${rol}`);
  if (await Usuario.exists({ email: email.toLowerCase() })) return console.info(`El usuario ${rol} ya existe`);
  await Usuario.create({ nombre, email, password, rol, isVerified: true });
  console.info(`Usuario ${rol} creado`);
};

try {
  await conectarDB();
  const categorias = await insertarSinDuplicar(Categoria, categoriasIniciales);
  const menus = await insertarSinDuplicar(Menu, menusIniciales);
  console.info(`Categorías nuevas: ${categorias.upsertedCount} · Menús nuevos: ${menus.upsertedCount}`);
  await crearUsuario("SEED_ADMIN", "admin");
  await crearUsuario("SEED_CLIENT", "cliente");
} catch (error) {
  console.error("Error en el seed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
