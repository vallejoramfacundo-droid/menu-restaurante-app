import mongoose from "mongoose";
const categoriaSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minLength: 2,
        maxLength: 60,
    },
    estado: {
        type: String,
        enum: ["activa", "inactiva"],
        default: "activa",
    },
}, { timestamps: true });

export default mongoose.model("Categoria", categoriaSchema);