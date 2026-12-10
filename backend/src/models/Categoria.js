import mongoose from "mongoose";

const categoriaSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true, unique: true },
    activa: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model("Categoria", categoriaSchema);
