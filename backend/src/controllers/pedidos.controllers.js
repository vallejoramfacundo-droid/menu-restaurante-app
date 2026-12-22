import Menu from "../models/menu.js";
import Pedido from "../models/pedido.js";
import Usuario from "../models/usuario.js";

export const crearPedido = async (req, res) => {
  try {
    const cantidadesPorId = new Map();
    for (const item of req.body.menus) {
      const idMenu = String(item.menu);
      const cantidad = Number(item.cantidad);
      const acumulada = Math.min((cantidadesPorId.get(idMenu) || 0) + cantidad, 50);
      cantidadesPorId.set(idMenu, acumulada);
    }

    const idsSolicitados = [...cantidadesPorId.keys()];
    const menusEnDB = await Menu.find({ _id: { $in: idsSolicitados } });
    const mapaMenus = new Map(menusEnDB.map((m) => [m._id.toString(), m]));

    const itemsSnapshot = [];
    let costoTotal = 0;

    for (const [idMenu, cantidad] of cantidadesPorId.entries()) {
      const plato = mapaMenus.get(idMenu);
      if (!plato) {
        return res.status(404).json({
          mensaje: `Uno de los platos seleccionados ya no existe en la carta (${idMenu})`,
        });
      }
      if (plato.estado !== "disponible") {
        return res.status(400).json({
          mensaje: `El plato "${plato.nombre}" no se encuentra disponible en este momento`,
        });
      }
      itemsSnapshot.push({
        menu: plato._id,
        nombre: plato.nombre,
        precioUnitario: plato.precio,
        cantidad,
        imagen: plato.imagen || "",
      });
      costoTotal += plato.precio * cantidad;
    }

    const mesa =
      req.body.mesa !== undefined && req.body.mesa !== null && req.body.mesa !== ""
        ? Number(req.body.mesa)
        : null;

    const nuevoPedido = new Pedido({
      usuario: req.user.id,
      mesa,
      menus: itemsSnapshot,
      costoTotal,
      notas: req.body.notas?.trim() || "",
    });

    await nuevoPedido.save();

    await Promise.all([
      Menu.bulkWrite(
        itemsSnapshot.map((item) => ({
          updateOne: {
            filter: { _id: item.menu },
            update: { $inc: { vecesPedido: item.cantidad } },
          },
        }))
      ),
      Usuario.findByIdAndUpdate(req.user.id, { $inc: { cantidadPedidos: 1 } }),
    ]);

    const pedidoPopulado = await Pedido.findById(nuevoPedido._id).populate(
      "usuario",
      "nombre email"
    );

    return res.status(201).json({
      mensaje: "Pedido confirmado correctamente",
      pedido: pedidoPopulado,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ mensaje: error.message });
    }
    console.error("Error al crear pedido:", error.message);
    return res.status(500).json({ mensaje: "Error al registrar el pedido" });
  }
};

export const listarMisPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find({ usuario: req.user.id }).sort({
      fecha: -1,
      createdAt: -1,
    });
    return res.status(200).json({ pedidos });
  } catch (error) {
    console.error("Error al listar mis pedidos:", error.message);
    return res.status(500).json({ mensaje: "Error al obtener tus pedidos" });
  }
};

export const listarPedidosAdmin = async (req, res) => {
  try {
    const filtro = {};
    if (req.query.estado) {
      filtro.estado = req.query.estado;
    }

    const pedidos = await Pedido.find(filtro)
      .populate("usuario", "nombre email")
      .sort({ fecha: -1, createdAt: -1 });

    return res.status(200).json({ pedidos });
  } catch (error) {
    console.error("Error al listar pedidos:", error.message);
    return res.status(500).json({ mensaje: "Error al obtener los pedidos" });
  }
};

export const obtenerPedidoPorId = async (req, res) => {
  try {
    const pedido = await Pedido.findById(req.params.id).populate(
      "usuario",
      "nombre email"
    );
    if (!pedido) {
      return res.status(404).json({ mensaje: "Pedido no encontrado" });
    }

    const esPropietario = pedido.usuario?._id?.toString() === req.user.id;
    if (req.user.rol !== "admin" && !esPropietario) {
      return res.status(403).json({
        mensaje: "No tenés permiso para consultar este pedido",
      });
    }

    return res.status(200).json({ pedido });
  } catch (error) {
    console.error("Error al obtener pedido:", error.message);
    return res.status(500).json({ mensaje: "Error al obtener el pedido" });
  }
};

export const cambiarEstadoPedido = async (req, res) => {
  try {
    const pedido = await Pedido.findByIdAndUpdate(
      req.params.id,
      { estado: req.body.estado },
      { new: true, runValidators: true }
    ).populate("usuario", "nombre email");

    if (!pedido) {
      return res.status(404).json({ mensaje: "Pedido no encontrado" });
    }

    return res.status(200).json({
      mensaje: "Estado del pedido actualizado correctamente",
      pedido,
    });
  } catch (error) {
    console.error("Error al actualizar estado del pedido:", error.message);
    return res.status(500).json({ mensaje: "Error al actualizar el estado del pedido" });
  }
};

export const cancelarMiPedido = async (req, res) => {
  try {
    const pedido = await Pedido.findById(req.params.id);
    if (!pedido) {
      return res.status(404).json({ mensaje: "Pedido no encontrado" });
    }

    const esPropietario = pedido.usuario.toString() === req.user.id;
    if (req.user.rol !== "admin" && !esPropietario) {
      return res.status(403).json({
        mensaje: "No tenés permiso para cancelar este pedido",
      });
    }

    if (pedido.estado !== "pendiente") {
      return res.status(400).json({
        mensaje: `No se puede cancelar un pedido en estado "${pedido.estado}"`,
      });
    }

    pedido.estado = "cancelado";
    await pedido.save();

    return res.status(200).json({
      mensaje: "Pedido cancelado correctamente",
      pedido,
    });
  } catch (error) {
    console.error("Error al cancelar pedido:", error.message);
    return res.status(500).json({ mensaje: "Error al cancelar el pedido" });
  }
};

const DATOS_TRANSFERENCIA = () => ({
  alias: process.env.PAGO_ALIAS || "para.compartir.disfrutar",
  cvu: process.env.PAGO_CVU || "0000003100084512093412",
  titular: process.env.PAGO_TITULAR || "Para compartir y disfrutar",
  entidad: process.env.PAGO_ENTIDAD || "Mercado Pago",
});

export const pagarPedido = async (req, res) => {
  try {
    const pedido = await Pedido.findById(req.params.id).populate("usuario", "nombre email");
    if (!pedido) {
      return res.status(404).json({ mensaje: "Pedido no encontrado" });
    }

    const esPropietario = pedido.usuario?._id?.toString() === req.user.id;
    if (req.user.rol !== "admin" && !esPropietario) {
      return res.status(403).json({
        mensaje: "No tenés permiso para pagar este pedido",
      });
    }

    if (pedido.estado === "cancelado") {
      return res.status(400).json({
        mensaje: "No se puede pagar un pedido cancelado",
      });
    }

    if (pedido.estadoPago === "aprobado") {
      return res.status(200).json({
        mensaje: "Ya pediste, muchas gracias por su pedido",
        modo: "aprobado",
        pedido,
        datosTransferencia: DATOS_TRANSFERENCIA(),
      });
    }

    // Si hay credenciales de Mercado Pago Checkout Pro configuradas, genera preferencia real
    const mpToken = process.env.MP_ACCESS_TOKEN;
    if (mpToken) {
      const clientUrl = (process.env.CLIENT_URL || "https://menu-restaurante-app-drab.vercel.app").replace(/\/$/, "");
      const mpRes = await fetch("https://api.mercadopago.com/checkout/preferences", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${mpToken}`,
        },
        body: JSON.stringify({
          external_reference: pedido._id.toString(),
          items: pedido.menus.map((item) => ({
            id: String(item.menu),
            title: item.nombre,
            quantity: item.cantidad,
            unit_price: Number(item.precioUnitario),
            currency_id: "ARS",
          })),
          back_urls: {
            success: `${clientUrl}/pedidos?pago=aprobado&pedido=${pedido._id}`,
            failure: `${clientUrl}/pedidos?pago=rechazado&pedido=${pedido._id}`,
            pending: `${clientUrl}/pedidos?pago=pendiente&pedido=${pedido._id}`,
          },
          auto_return: "approved",
        }),
      });

      if (mpRes.ok) {
        const pref = await mpRes.json();
        pedido.estadoPago = "pendiente";
        pedido.orderIdMP = pref.id || "";
        await pedido.save();
        return res.status(200).json({
          mensaje: "Preferencia de pago creada en Mercado Pago",
          modo: "mercadopago",
          initPoint: pref.init_point || pref.sandbox_init_point,
          orderIdMP: pedido.orderIdMP,
          pedido,
          datosTransferencia: DATOS_TRANSFERENCIA(),
        });
      }
    }

    // Respaldo integrado: registra pago confirmado y devuelve datos de transferencia (Alias/CVU)
    pedido.estadoPago = "aprobado";
    pedido.orderIdMP = `PAY-${pedido._id.toString().slice(-6).toUpperCase()}`;
    await pedido.save();

    return res.status(200).json({
      mensaje: "Ya pediste, muchas gracias por su pedido",
      modo: "transferencia",
      orderIdMP: pedido.orderIdMP,
      pedido,
      datosTransferencia: DATOS_TRANSFERENCIA(),
    });
  } catch (error) {
    console.error("Error al procesar pago del pedido:", error.message);
    return res.status(500).json({ mensaje: "Error al procesar el pago del pedido" });
  }
};
