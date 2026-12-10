import mongoose from "mongoose";
import Categoria from "../models/Categoria.js";
import Menu from "../models/Menu.js";

const esObjectIdValido = (id) => mongoose.Types.ObjectId.isValid(id);

export const obtenerCategorias = async (req, res) => {
  try {
    const filtro = {};

    if (req.query.activa !== undefined) {
      if (req.query.activa !== "true" && req.query.activa !== "false") {
        return res.status(400).json({
          mensaje: "El parámetro 'activa' debe ser 'true' o 'false'"
        });
      }
      filtro.activa = req.query.activa === "true";
    }

    const categorias = await Categoria.find(filtro).sort({ orden: 1, nombre: 1 });
    return res.json(categorias);
  } catch (error) {
    return res.status(500).json({
      mensaje: "Error al obtener las categorías",
      detalle: error.message
    });
  }
};

export const obtenerCategoriaPorId = async (req, res) => {
  try {
    const { id } = req.params;
    if (!esObjectIdValido(id)) {
      return res.status(400).json({ mensaje: "ID de categoría inválido" });
    }

    const categoria = await Categoria.findById(id);
    if (!categoria) {
      return res.status(404).json({ mensaje: "Categoría no encontrada" });
    }

    return res.json(categoria);
  } catch (error) {
    return res.status(500).json({
      mensaje: "Error al obtener la categoría",
      detalle: error.message
    });
  }
};

export const crearCategoria = async (req, res) => {
  try {
    const { nombre, descripcion, orden, activa } = req.body;
    const nuevaCategoria = new Categoria({
      nombre,
      descripcion,
      orden,
      activa
    });

    const guardada = await nuevaCategoria.save();
    return res.status(201).json(guardada);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        mensaje: "Ya existe una categoría con ese nombre"
      });
    }
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        mensaje: "Datos inválidos para crear la categoría",
        detalle: error.message
      });
    }
    return res.status(500).json({
      mensaje: "Error al crear la categoría",
      detalle: error.message
    });
  }
};

export const actualizarCategoria = async (req, res) => {
  try {
    const { id } = req.params;
    if (!esObjectIdValido(id)) {
      return res.status(400).json({ mensaje: "ID de categoría inválido" });
    }

    const camposPermitidos = ["nombre", "descripcion", "orden", "activa"];
    const datosActualizados = {};
    for (const campo of camposPermitidos) {
      if (req.body[campo] !== undefined) {
        datosActualizados[campo] = req.body[campo];
      }
    }

    if (Object.keys(datosActualizados).length === 0) {
      return res.status(400).json({
        mensaje: "Debe enviar al menos un campo válido para actualizar"
      });
    }

    const categoriaActualizada = await Categoria.findByIdAndUpdate(
      id,
      datosActualizados,
      { new: true, runValidators: true }
    );

    if (!categoriaActualizada) {
      return res.status(404).json({ mensaje: "Categoría no encontrada" });
    }

    return res.json(categoriaActualizada);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        mensaje: "Ya existe una categoría con ese nombre"
      });
    }
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        mensaje: "Datos inválidos para actualizar la categoría",
        detalle: error.message
      });
    }
    return res.status(500).json({
      mensaje: "Error al actualizar la categoría",
      detalle: error.message
    });
  }
};

export const eliminarCategoria = async (req, res) => {
  try {
    const { id } = req.params;
    if (!esObjectIdValido(id)) {
      return res.status(400).json({ mensaje: "ID de categoría inválido" });
    }

    const tieneMenusAsociados = await Menu.exists({ categoria: id });
    if (tieneMenusAsociados) {
      return res.status(409).json({
        mensaje: "No se puede eliminar la categoría porque tiene platos asociados"
      });
    }

    const categoriaEliminada = await Categoria.findByIdAndDelete(id);
    if (!categoriaEliminada) {
      return res.status(404).json({ mensaje: "Categoría no encontrada" });
    }

    return res.json({
      mensaje: "Categoría eliminada correctamente",
      categoria: categoriaEliminada
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: "Error al eliminar la categoría",
      detalle: error.message
    });
  }
};
