import Categoria from "../models/categoria.js";
import Menu, { ETIQUETAS_MENU } from "../models/menu.js";
import { categoriasIniciales, menusIniciales } from "../database/datosIniciales.js";
import {
  IMAGEN_POR_DEFECTO,
  construirFiltroMenus,
  construirOrdenMenus,
  normalizarLista,
} from "../utils/menuHelpers.js";
import { subirImagenACloudinary } from "../utils/subirImagen.js";

const cloudinaryConfigurado = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

const resolverImagen = async (req, imagenFallback) => {
  if (req.file) {
    if (!cloudinaryConfigurado()) {
      const err = new Error(
        "Cloudinary no está configurado en el servidor. Definí CLOUDINARY_* en .env o enviá una URL de imagen."
      );
      err.statusCode = 503;
      throw err;
    }
    const resultado = await subirImagenACloudinary(req.file.buffer);
    return resultado.secure_url;
  }
  const urlBody = req.body.imagen?.trim();
  return urlBody || imagenFallback;
};

const filtrarEtiquetasValidas = (valor) =>
  normalizarLista(valor).filter((etiqueta) => ETIQUETAS_MENU.includes(etiqueta));

export const listarMenus = async (req, res) => {
  try {
    const {
      termino = "",
      categoria = "",
      etiqueta = "",
      soloDisponibles = "false",
      orden = "destacados",
      pagina,
      limite,
    } = req.query;

    const filtro = construirFiltroMenus({
      termino,
      categoria,
      etiqueta,
      soloDisponibles,
    });
    const ordenQuery = construirOrdenMenus(orden);

    const usaPaginacion = pagina !== undefined || limite !== undefined;
    const paginaNum = Math.max(1, Number.parseInt(pagina, 10) || 1);
    const limiteNum = Math.min(50, Math.max(1, Number.parseInt(limite, 10) || 12));

    const total = await Menu.countDocuments(filtro);

    let consulta = Menu.find(filtro).sort(ordenQuery);
    if (usaPaginacion) {
      consulta = consulta.skip((paginaNum - 1) * limiteNum).limit(limiteNum);
    }

    const menus = await consulta;
    const totalPaginas = usaPaginacion ? Math.max(1, Math.ceil(total / limiteNum)) : 1;

    return res.status(200).json({
      menus,
      total,
      pagina: usaPaginacion ? paginaNum : 1,
      limite: usaPaginacion ? limiteNum : total,
      totalPaginas,
    });
  } catch (error) {
    console.error("Error al listar menús:", error.message);
    return res.status(500).json({ mensaje: "Error al obtener los menús" });
  }
};

export const obtenerMenuPorId = async (req, res) => {
  try {
    const menu = await Menu.findById(req.params.id);
    if (!menu) {
      return res.status(404).json({ mensaje: "Menú no encontrado" });
    }
    return res.status(200).json({ menu });
  } catch (error) {
    console.error("Error al obtener menú:", error.message);
    return res.status(500).json({ mensaje: "Error al obtener el menú" });
  }
};

export const crearMenu = async (req, res) => {
  try {
    const imagen = await resolverImagen(req, IMAGEN_POR_DEFECTO);
    const menu = new Menu({
      nombre: req.body.nombre.trim(),
      precio: Number(req.body.precio),
      categoria: req.body.categoria.trim(),
      detalle: req.body.detalle.trim(),
      estado: req.body.estado || "disponible",
      imagen,
      ingredientes: normalizarLista(req.body.ingredientes),
      etiquetas: filtrarEtiquetasValidas(req.body.etiquetas),
    });

    await menu.save();
    return res.status(201).json({
      mensaje: "Menú creado correctamente",
      menu,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ mensaje: error.message });
    }
    if (error.code === 11000) {
      return res.status(409).json({ mensaje: "Ya existe un menú con ese nombre" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ mensaje: error.message });
    }
    console.error("Error al crear menú:", error.message);
    return res.status(500).json({ mensaje: "Error al crear el menú" });
  }
};

export const actualizarMenu = async (req, res) => {
  try {
    const menuExistente = await Menu.findById(req.params.id);
    if (!menuExistente) {
      return res.status(404).json({ mensaje: "Menú no encontrado" });
    }

    const imagen = await resolverImagen(req, menuExistente.imagen);

    menuExistente.nombre = req.body.nombre.trim();
    menuExistente.precio = Number(req.body.precio);
    menuExistente.categoria = req.body.categoria.trim();
    menuExistente.detalle = req.body.detalle.trim();
    if (req.body.estado) {
      menuExistente.estado = req.body.estado;
    }
    menuExistente.imagen = imagen;
    if (req.body.ingredientes !== undefined) {
      menuExistente.ingredientes = normalizarLista(req.body.ingredientes);
    }
    if (req.body.etiquetas !== undefined) {
      menuExistente.etiquetas = filtrarEtiquetasValidas(req.body.etiquetas);
    }

    await menuExistente.save();

    return res.status(200).json({
      mensaje: "Menú actualizado correctamente",
      menu: menuExistente,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ mensaje: error.message });
    }
    if (error.code === 11000) {
      return res.status(409).json({ mensaje: "Ya existe un menú con ese nombre" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ mensaje: error.message });
    }
    console.error("Error al actualizar menú:", error.message);
    return res.status(500).json({ mensaje: "Error al actualizar el menú" });
  }
};

export const cambiarEstadoMenu = async (req, res) => {
  try {
    const menu = await Menu.findByIdAndUpdate(
      req.params.id,
      { estado: req.body.estado },
      { new: true, runValidators: true }
    );
    if (!menu) {
      return res.status(404).json({ mensaje: "Menú no encontrado" });
    }
    return res.status(200).json({
      mensaje: "Estado del menú actualizado correctamente",
      menu,
    });
  } catch (error) {
    console.error("Error al cambiar estado del menú:", error.message);
    return res.status(500).json({ mensaje: "Error al actualizar el estado del menú" });
  }
};

export const eliminarMenu = async (req, res) => {
  try {
    const menu = await Menu.findByIdAndDelete(req.params.id);
    if (!menu) {
      return res.status(404).json({ mensaje: "Menú no encontrado" });
    }
    return res.status(200).json({
      mensaje: "Menú eliminado correctamente",
      menu,
    });
  } catch (error) {
    console.error("Error al eliminar menú:", error.message);
    return res.status(500).json({ mensaje: "Error al eliminar el menú" });
  }
};

export const restaurarCarta = async (_req, res) => {
  try {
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

    const [categoriasRes, menusRes] = await Promise.all([
      insertarSinDuplicar(Categoria, categoriasIniciales),
      insertarSinDuplicar(Menu, menusIniciales),
    ]);

    return res.status(200).json({
      mensaje: "Carta inicial restaurada correctamente",
      categoriasInsertadas: categoriasRes.upsertedCount,
      menusInsertados: menusRes.upsertedCount,
    });
  } catch (error) {
    console.error("Error al restaurar la carta:", error.message);
    return res.status(500).json({ mensaje: "Error al restaurar la carta inicial" });
  }
};
