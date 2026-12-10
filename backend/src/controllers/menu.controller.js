import mongoose from "mongoose";
import Categoria from "../models/Categoria.js";
import Menu from "../models/Menu.js";

const esObjectIdValido = (id) => mongoose.Types.ObjectId.isValid(id);

export const obtenerMenus = async (req, res) => {
  try {
    const filtro = {};
    const { categoria, disponible, destacado } = req.query;

    if (categoria !== undefined && categoria !== "") {
      if (!esObjectIdValido(categoria)) {
        return res.status(400).json({
          mensaje: "El parámetro 'categoria' debe ser un ObjectId válido"
        });
      }
      filtro.categoria = categoria;
    }

    if (disponible !== undefined && disponible !== "") {
      if (disponible !== "true" && disponible !== "false") {
        return res.status(400).json({
          mensaje: "El parámetro 'disponible' debe ser 'true' o 'false'"
        });
      }
      filtro.disponible = disponible === "true";
    }

    if (destacado !== undefined && destacado !== "") {
      if (destacado !== "true" && destacado !== "false") {
        return res.status(400).json({
          mensaje: "El parámetro 'destacado' debe ser 'true' o 'false'"
        });
      }
      filtro.destacado = destacado === "true";
    }

    const menus = await Menu.find(filtro)
      .populate("categoria", "nombre orden")
      .sort({ createdAt: -1 });

    return res.json(menus);
  } catch (error) {
    return res.status(500).json({
      mensaje: "Error al obtener el menú",
      detalle: error.message
    });
  }
};

export const obtenerMenuPorId = async (req, res) => {
  try {
    const { id } = req.params;
    if (!esObjectIdValido(id)) {
      return res.status(400).json({ mensaje: "ID de plato inválido" });
    }

    const menu = await Menu.findById(id).populate("categoria", "nombre orden");
    if (!menu) {
      return res.status(404).json({ mensaje: "Plato no encontrado" });
    }

    return res.json(menu);
  } catch (error) {
    return res.status(500).json({
      mensaje: "Error al obtener el plato",
      detalle: error.message
    });
  }
};

export const crearMenu = async (req, res) => {
  try {
    const {
      nombre,
      descripcion,
      precio,
      imagen,
      categoria,
      disponible,
      destacado
    } = req.body;

    if (!categoria || !esObjectIdValido(categoria)) {
      return res.status(400).json({
        mensaje: "Debe indicar una categoría válida (ObjectId)"
      });
    }

    const categoriaExiste = await Categoria.exists({ _id: categoria });
    if (!categoriaExiste) {
      return res.status(404).json({
        mensaje: "La categoría indicada no existe"
      });
    }

    const nuevoMenu = new Menu({
      nombre,
      descripcion,
      precio,
      imagen,
      categoria,
      disponible,
      destacado
    });

    const guardado = await nuevoMenu.save();
    await guardado.populate("categoria", "nombre orden");

    return res.status(201).json(guardado);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        mensaje: "Ya existe un plato con esos datos únicos"
      });
    }
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        mensaje: "Datos inválidos para crear el plato",
        detalle: error.message
      });
    }
    return res.status(500).json({
      mensaje: "Error al crear el plato",
      detalle: error.message
    });
  }
};

export const actualizarMenu = async (req, res) => {
  try {
    const { id } = req.params;
    if (!esObjectIdValido(id)) {
      return res.status(400).json({ mensaje: "ID de plato inválido" });
    }

    const camposPermitidos = [
      "nombre",
      "descripcion",
      "precio",
      "imagen",
      "categoria",
      "disponible",
      "destacado"
    ];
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

    if (datosActualizados.categoria !== undefined) {
      if (!esObjectIdValido(datosActualizados.categoria)) {
        return res.status(400).json({
          mensaje: "El campo 'categoria' debe ser un ObjectId válido"
        });
      }
      const categoriaExiste = await Categoria.exists({
        _id: datosActualizados.categoria
      });
      if (!categoriaExiste) {
        return res.status(404).json({
          mensaje: "La categoría indicada no existe"
        });
      }
    }

    const menuActualizado = await Menu.findByIdAndUpdate(
      id,
      datosActualizados,
      { new: true, runValidators: true }
    ).populate("categoria", "nombre orden");

    if (!menuActualizado) {
      return res.status(404).json({ mensaje: "Plato no encontrado" });
    }

    return res.json(menuActualizado);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        mensaje: "Conflicto por dato duplicado al actualizar el plato"
      });
    }
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        mensaje: "Datos inválidos para actualizar el plato",
        detalle: error.message
      });
    }
    return res.status(500).json({
      mensaje: "Error al actualizar el plato",
      detalle: error.message
    });
  }
};

export const eliminarMenu = async (req, res) => {
  try {
    const { id } = req.params;
    if (!esObjectIdValido(id)) {
      return res.status(400).json({ mensaje: "ID de plato inválido" });
    }

    const menuEliminado = await Menu.findByIdAndDelete(id);
    if (!menuEliminado) {
      return res.status(404).json({ mensaje: "Plato no encontrado" });
    }

    return res.json({
      mensaje: "Plato eliminado correctamente",
      menu: menuEliminado
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: "Error al eliminar el plato",
      detalle: error.message
    });
  }
};
