import Menu from "../models/Menu.js";

export const obtenerMenus = async (req, res) => {
  try {
    const menus = await Menu.find().sort({ createdAt: -1 });
    res.json(menus);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al obtener el menú" });
  }
};

export const crearMenu = async (req, res) => {
  try {
    const nuevoMenu = new Menu(req.body);
    const guardado = await nuevoMenu.save();
    res.status(201).json(guardado);
  } catch (error) {
    res.status(400).json({ mensaje: "Error al crear el plato", detalle: error.message });
  }
};
