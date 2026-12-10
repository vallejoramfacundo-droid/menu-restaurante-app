import mongoose from "mongoose";

const menuSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    descripcion: { type: String, required: true, trim: true },
    precio: { type: Number, required: true, min: 0 },
    imagen: { type: String, default: "" },
    categoria: { type: String, required: true, trim: true },
    disponible: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model("Menu", menuSchema);
