import dotenv from "dotenv";
import mongoose from "mongoose";
import { pathToFileURL } from "node:url";
import Categoria from "./models/Categoria.js";
import Menu from "./models/Menu.js";

dotenv.config();

const CATEGORIAS_INICIALES = [
  {
    nombre: "Entradas",
    descripcion: "Para abrir el apetito y compartir en la mesa.",
    orden: 1,
    activa: true
  },
  {
    nombre: "Parrilla / Principales",
    descripcion: "Cortes a las brasas y platos clásicos de nuestra cocina.",
    orden: 2,
    activa: true
  },
  {
    nombre: "Guarniciones",
    descripcion: "Acompañamientos caseros recién salidos de la cocina.",
    orden: 3,
    activa: true
  },
  {
    nombre: "Postres",
    descripcion: "Dulces artesanales para cerrar la comida.",
    orden: 4,
    activa: true
  },
  {
    nombre: "Bebidas",
    descripcion: "Limonadas artesanales, aguas y vinos seleccionados.",
    orden: 5,
    activa: true
  }
];

const PLATOS_INICIALES = [
  {
    categoriaNombre: "Entradas",
    nombre: "Empanadas de carne cortada a cuchillo (x2)",
    descripcion: "Masa casera horneada al momento con relleno jugoso de carne, cebolla y especias.",
    precio: 4200,
    imagen: "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80",
    disponible: true,
    destacado: true
  },
  {
    categoriaNombre: "Entradas",
    nombre: "Provoleta a la parrilla",
    descripcion: "Queso provolone fundido a las brasas con orégano fresco, oliva y tomates confitados.",
    precio: 7800,
    imagen: "https://images.unsplash.com/photo-1541529086526-db283c563270?auto=format&fit=crop&w=800&q=80",
    disponible: true,
    destacado: true
  },
  {
    categoriaNombre: "Entradas",
    nombre: "Bruschettas de jamón crudo y rúcula",
    descripcion: "Pan de campo tostado con queso crema especiado, jamón crudo y hojas frescas de rúcula.",
    precio: 6500,
    imagen: "",
    disponible: true,
    destacado: false
  },
  {
    categoriaNombre: "Parrilla / Principales",
    nombre: "Bife de chorizo a las brasas (400 g)",
    descripcion: "Corte seleccionado cocido al punto elegido, acompañado de manteca de hierbas y criolla.",
    precio: 18500,
    imagen: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
    disponible: true,
    destacado: true
  },
  {
    categoriaNombre: "Parrilla / Principales",
    nombre: "Milanesa a la napolitana con papas fritas",
    descripcion: "Ternera empanada crocante con salsa de tomate casera, jamón, mozzarella gratinada y papas bastón.",
    precio: 14200,
    imagen: "https://images.unsplash.com/photo-1632778149955-e80f8ceca2e8?auto=format&fit=crop&w=800&q=80",
    disponible: true,
    destacado: true
  },
  {
    categoriaNombre: "Parrilla / Principales",
    nombre: "Entraña trenzada con chimichurri",
    descripcion: "Entraña tierna sellada a fuego fuerte con nuestro chimichurri artesanal de la casa.",
    precio: 19200,
    imagen: "https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=800&q=80",
    disponible: false,
    destacado: false
  },
  {
    categoriaNombre: "Parrilla / Principales",
    nombre: "Sorrentinos de jamón y mozzarella",
    descripcion: "Pasta rellena artesanal servida con salsa fileto, albahaca fresca y queso estacionado.",
    precio: 12800,
    imagen: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80",
    disponible: true,
    destacado: false
  },
  {
    categoriaNombre: "Guarniciones",
    nombre: "Papas fritas a caballo",
    descripcion: "Porción abundante de papas fritas crujientes coronadas con dos huevos de campo.",
    precio: 5900,
    imagen: "https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=800&q=80",
    disponible: true,
    destacado: false
  },
  {
    categoriaNombre: "Guarniciones",
    nombre: "Ensalada mixta de la huerta",
    descripcion: "Mix de hojas verdes, tomates cherry, cebolla morada y vinagreta de aceto y oliva.",
    precio: 4800,
    imagen: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80",
    disponible: true,
    destacado: false
  },
  {
    categoriaNombre: "Postres",
    nombre: "Flan casero mixto",
    descripcion: "Flan tradicional de huevos de campo con caramelo artesanal, dulce de leche y crema chantilly.",
    precio: 5400,
    imagen: "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=800&q=80",
    disponible: true,
    destacado: true
  },
  {
    categoriaNombre: "Postres",
    nombre: "Volcán de chocolate con helado",
    descripcion: "Bizcocho tibio de chocolate semiamargo con centro fundido y bocha de crema americana.",
    precio: 6900,
    imagen: "",
    disponible: true,
    destacado: false
  },
  {
    categoriaNombre: "Bebidas",
    nombre: "Limonada casera con menta y jengibre",
    descripcion: "Jarra refrescante de 1 litro exprimida en el momento con hojas de menta fresca.",
    precio: 5200,
    imagen: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80",
    disponible: true,
    destacado: false
  },
  {
    categoriaNombre: "Bebidas",
    nombre: "Copa de Malbec Reserva Mendoza",
    descripcion: "Vino tinto de altura con notas de ciruela madura, vainilla y paso equilibrado en boca.",
    precio: 6800,
    imagen: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80",
    disponible: true,
    destacado: true
  }
];

export const sembrarDatosIniciales = async ({ reset = false } = {}) => {
  if (reset) {
    await Menu.deleteMany({});
    await Categoria.deleteMany({});
  }

  const mapaCategorias = new Map();

  for (const cat of CATEGORIAS_INICIALES) {
    const doc = await Categoria.findOneAndUpdate(
      { nombre: cat.nombre },
      { $set: cat },
      { upsert: true, new: true, runValidators: true }
    );
    mapaCategorias.set(cat.nombre, doc._id);
  }

  let platosProcesados = 0;
  for (const plato of PLATOS_INICIALES) {
    const categoriaId = mapaCategorias.get(plato.categoriaNombre);
    const { categoriaNombre, ...datosPlato } = plato;

    await Menu.findOneAndUpdate(
      { nombre: datosPlato.nombre },
      { $set: { ...datosPlato, categoria: categoriaId } },
      { upsert: true, new: true, runValidators: true }
    );
    platosProcesados += 1;
  }

  return {
    categorias: mapaCategorias.size,
    platos: platosProcesados
  };
};

const ejecutadoDirectamente =
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (ejecutadoDirectamente) {
  const uri =
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/menu_restaurante";
  const reset = process.argv.includes("--reset");

  (async () => {
    try {
      await mongoose.connect(uri);
      console.log("Conectado a MongoDB para ejecutar seed...");
      if (reset) {
        console.log("Colecciones limpiadas (--reset).");
      }
      const { categorias, platos } = await sembrarDatosIniciales({ reset });
      console.log(
        `Seed completado: ${categorias} categorías y ${platos} platos listos.`
      );
    } catch (error) {
      console.error("Error al ejecutar el seed:", error.message);
      process.exitCode = 1;
    } finally {
      await mongoose.disconnect();
    }
  })();
}
