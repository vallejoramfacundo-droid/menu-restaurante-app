import mongoose from "mongoose";

const menuSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, "El nombre del plato es obligatorio"],
      trim: true
    },
    descripcion: {
      type: String,
      trim: true,
      default: ""
    },
    precio: {
      type: Number,
      required: [true, "El precio es obligatorio"],
      min: [0, "El precio no puede ser negativo"]
    },
    imagen: {
      type: String,
      trim: true,
      default: ""
    },
    categoria: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Categoria",
      required: [true, "La categoría es obligatoria"]
    },
    disponible: {
      type: Boolean,
      default: true
    },
    destacado: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

export default mongoose.model("Menu", menuSchema);
