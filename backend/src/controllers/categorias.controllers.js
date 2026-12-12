import Categoria from "../models/categoria.js";

export const listarCategorias = async (req, res) => {
  try {
    const filtro = {};
    if (req.query.estado) {
      filtro.estado = req.query.estado;
    } else if (req.query.todas !== "true") {
      filtro.estado = "activa";
    }

    const categorias = await Categoria.find(filtro).sort({ nombre: 1 });
    return res.status(200).json({ categorias });
  } catch (error) {
    return res.status(500).json({ mensaje: "Error al obtener las categorias" });
  }
};

export const obtenerCategoriaPorId = async (req, res) => {
  try {
    const { id } = req.params;
    const categoria = await Categoria.findById(id);

    if (!categoria) {
      return res.status(404).json({ mensaje: "Categoria no encontrada" });
    }

    return res.status(200).json({ categoria });
  } catch (error) {
    return res.status(500).json({ mensaje: "Error al obtener la categoria" });
  }
};

export const crearCategoria = async (req, res) => {
  try {
    const nombre = req.body.nombre?.trim();
    const estado = req.body.estado ?? "activa";

    const categoria = new Categoria({ nombre, estado });
    await categoria.save();

    return res.status(201).json({
      mensaje: "Categoria creada correctamente",
      categoria,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ mensaje: "Ya existe una categoria con ese nombre" });
    }
    return res.status(500).json({ mensaje: "Error al crear la categoria" });
  }
};

export const actualizarCategoria = async (req, res) => {
  try {
    const { id } = req.params;
    const cambios = {};

    if (req.body.nombre !== undefined) {
      cambios.nombre = req.body.nombre.trim();
    }
    if (req.body.estado !== undefined) {
      cambios.estado = req.body.estado;
    }

    const categoria = await Categoria.findByIdAndUpdate(id, cambios, {
      new: true,
      runValidators: true,
    });

    if (!categoria) {
      return res.status(404).json({ mensaje: "Categoria no encontrada" });
    }

    return res.status(200).json({
      mensaje: "Categoria actualizada correctamente",
      categoria,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ mensaje: "Ya existe una categoria con ese nombre" });
    }
    return res.status(500).json({ mensaje: "Error al actualizar la categoria" });
  }
};

export const cambiarEstadoCategoria = async (req, res) => {
  try {
    const { id } = req.params;
    const categoria = await Categoria.findById(id);

    if (!categoria) {
      return res.status(404).json({ mensaje: "Categoria no encontrada" });
    }

    const nuevoEstado =
      req.body.estado ?? (categoria.estado === "activa" ? "inactiva" : "activa");

    categoria.estado = nuevoEstado;
    await categoria.save();

    return res.status(200).json({
      mensaje: "Estado de la categoria actualizado correctamente",
      categoria,
    });
  } catch (error) {
    return res.status(500).json({ mensaje: "Error al cambiar el estado de la categoria" });
  }
};

export const eliminarCategoria = async (req, res) => {
  try {
    const { id } = req.params;
    const categoria = await Categoria.findByIdAndDelete(id);

    if (!categoria) {
      return res.status(404).json({ mensaje: "Categoria no encontrada" });
    }

    return res.status(200).json({
      mensaje: "Categoria eliminada correctamente",
      categoria,
    });
  } catch (error) {
    return res.status(500).json({ mensaje: "Error al eliminar la categoria" });
  }
};
