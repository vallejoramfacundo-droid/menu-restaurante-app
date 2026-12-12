import mongoose, { Schema } from "mongoose";
import bcrypt from "bcryptjs";

const usuarioSchema = new Schema(
  {
    nombre: {
      type: String,
      required: true,
      minLength: 3,
      maxLength: 100,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      validate: {
        validator: (valor) => /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(valor),
        message: "El correo electrónico no tiene un formato válido",
      },
    },
    password: {
      type: String,
      required: true,
      trim: true,
      validate: {
        validator: (valor) =>
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,18}$/.test(valor),
        message:
          "La contraseña debe tener 8-18 caracteres, mayúscula, minúscula, número y símbolo",
      },
    },
    estado: {
      type: String,
      required: true,
      enum: ["activo", "inactivo"],
      default: "activo",
    },
    rol: {
      type: String,
      required: true,
      enum: ["admin", "cliente"],
      default: "cliente",
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    verificationCode: { type: String },
    verificationExpires: { type: Date },
    cantidadPedidos: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

usuarioSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

export default mongoose.model("Usuario", usuarioSchema);
