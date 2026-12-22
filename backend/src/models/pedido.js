import mongoose, { Schema } from "mongoose";

const itemPedidoSchema = new Schema(
  {
    menu: { type: Schema.Types.ObjectId, ref: "Menu", required: true },
    nombre: { type: String, required: true, trim: true },
    precioUnitario: { type: Number, required: true, min: 50 },
    cantidad: { type: Number, required: true, min: 1, max: 50 },
    imagen: { type: String, default: "" },
  },
  { _id: false }
);

const pedidoSchema = new Schema(
  {
    usuario: { type: Schema.Types.ObjectId, ref: "Usuario", required: true },
    fecha: { type: Date, default: Date.now },
    mesa: { type: Number, min: 1, max: 50, default: null },
    menus: {
      type: [itemPedidoSchema],
      validate: {
        validator: (items) => items.length > 0,
        message: "El pedido debe tener al menos un plato",
      },
    },
    costoTotal: { type: Number, required: true, min: 50 },
    estado: {
      type: String,
      enum: ["pendiente", "pagado", "realizado", "cancelado"],
      default: "pendiente",
    },
    estadoPago: {
      type: String,
      enum: ["no_pagado", "pendiente", "pagado", "aprobado", "rechazado"],
      default: "no_pagado",
    },
    orderIdMP: { type: String, default: "" },
    preferenceIdMP: { type: String, default: "" },
    paymentIdMP: { type: String, default: "" },
    initPointMP: { type: String, default: "" },
    notas: { type: String, trim: true, maxLength: 300, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Pedido", pedidoSchema);
