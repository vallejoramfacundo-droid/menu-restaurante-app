import mongoose from "mongoose";

export const ETIQUETAS_MENU = [
    "Vegetariano",
    "Vegano",
    "Sin TACC",
    "Picante",
    "Recomendado del Chef",
];

const URL_IMAGEN_REGEX =
    /^https?:\/\/.+\.(jpg|jpeg|png|webp|avif|svg)(\?.*)?$/i;

const menuSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minLength: 3,
        maxLength: 100,
    },
    estado: {
        type: String,
        enum: ["disponible", "no_disponible"],
        default: "disponible",
    },
    precio: {
        type: Number,
        required: true,
        min: 50,
        max: 1000000,
    },
    detalle: {
        type: String,
        required: true,
        trim: true,
        minLength: 10,
        maxLength: 500,
    },
    categoria: {
        type: String,
        required: true,
        trim: true,
        minLength: 2,
        maxLength: 60,
    },
    imagen: {
        type: String,
        required: true,
        trim: true,
        match: URL_IMAGEN_REGEX,
    },
    ingredientes: {
        type: [String],
        default: [],
    },
    etiquetas: {
        type: [String],
        enum: ETIQUETAS_MENU,
        default: [],
    },
    vecesPedido: {
        type: Number,
        default: 0,
        min: 0,
    },
}, { timestamps: true });

export default mongoose.model("Menu", menuSchema);