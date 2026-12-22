import { MercadoPagoConfig, MerchantOrder, Payment, Preference } from "mercadopago";
import QRCode from "qrcode";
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

const obtenerTokenMP = () =>
  (process.env.MP_ACCESS_TOKEN || process.env.MERCADOPAGO_ACCESS_TOKEN || "").trim();

const crearClienteMP = () => {
  const accessToken = obtenerTokenMP();
  if (!accessToken) return null;
  return new MercadoPagoConfig({ accessToken, options: { timeout: 10000 } });
};

const obtenerDatosTransferencia = () => {
  const alias = (process.env.PAGO_ALIAS || "").trim();
  const cvu = (process.env.PAGO_CVU || "").trim();
  const titular = (process.env.PAGO_TITULAR || "").trim();
  const entidad = (process.env.PAGO_ENTIDAD || "").trim();
  if (!alias && !cvu && !titular) return null;
  return {
    ...(alias ? { alias } : {}),
    ...(cvu ? { cvu } : {}),
    ...(titular ? { titular } : {}),
    ...(entidad ? { entidad } : {}),
  };
};

export const obtenerConfigPago = (_req, res) => {
  const mpConfigurado = Boolean(obtenerTokenMP());
  return res.status(200).json({
    mpConfigurado,
    mercadoPagoActivo: mpConfigurado,
    datosTransferencia: obtenerDatosTransferencia(),
  });
};

const esPedidoPagado = (pedido) =>
  Boolean(
    pedido &&
      (pedido.estado === "pagado" ||
        pedido.estadoPago === "pagado" ||
        pedido.estadoPago === "aprobado")
  );

const generarQrDinamico = async (url) => {
  if (!url) return "";
  return QRCode.toDataURL(url, {
    width: 320,
    margin: 2,
    errorCorrectionLevel: "M",
    color: { dark: "#09090b", light: "#ffffff" },
  });
};

const aplicarEstadoDesdePagoMP = async (pedido, pago) => {
  const statusMP = pago?.status || "sin_pago";

  if (statusMP === "approved") {
    pedido.estadoPago = "pagado";
    if (pedido.estado !== "realizado" && pedido.estado !== "cancelado") {
      pedido.estado = "pagado";
    }
    if (pago?.id) {
      pedido.paymentIdMP = String(pago.id);
      pedido.orderIdMP = String(pago.id);
    }
    await pedido.save();
    return { pagado: true, estadoMP: "approved" };
  }

  if (!esPedidoPagado(pedido)) {
    if (statusMP === "rejected" || statusMP === "cancelled") {
      pedido.estadoPago = "rechazado";
    } else if (statusMP === "pending" || statusMP === "in_process") {
      pedido.estadoPago = "pendiente";
    }
    if (pago?.id) {
      pedido.paymentIdMP = String(pago.id);
    }
    await pedido.save();
  }

  return { pagado: false, estadoMP: statusMP };
};

export const pagarPedido = async (req, res) => {
  const datosTransferencia = obtenerDatosTransferencia();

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

    if (esPedidoPagado(pedido)) {
      return res.status(200).json({
        mensaje: "Ya pediste, muchas gracias por su pedido. Este pedido ya figura como pagado.",
        pagado: true,
        modo: "pagado",
        pedido,
        datosTransferencia,
      });
    }

    const clienteMP = crearClienteMP();
    if (!clienteMP) {
      console.warn(
        "Mercado Pago aún no configurado: falta MP_ACCESS_TOKEN o MERCADOPAGO_ACCESS_TOKEN"
      );
      return res.status(200).json({
        mpConfigurado: false,
        pagado: false,
        modo: "en_configuracion",
        codigo: "MP_NO_CONFIGURADO",
        mensaje: "Pago automático con Mercado Pago en configuración.",
        pedido,
        datosTransferencia,
      });
    }

    const frontendUrl = (
      process.env.CLIENT_URL ||
      process.env.FRONTEND_URL ||
      "https://menu-restaurante-app-drab.vercel.app"
    ).replace(/\/$/, "");

    const backendUrl = (
      process.env.BACKEND_URL ||
      process.env.RENDER_EXTERNAL_URL ||
      "https://la-brasa-mesa-backend-l0nm.onrender.com"
    ).replace(/\/$/, "");

    const preferenceClient = new Preference(clienteMP);
    const bodyPreferencia = {
      external_reference: pedido._id.toString(),
      items: pedido.menus.map((item) => ({
        id: String(item.menu),
        title: item.nombre,
        quantity: Number(item.cantidad),
        unit_price: Number(item.precioUnitario),
        currency_id: "ARS",
      })),
      back_urls: {
        success: `${frontendUrl}/pedidos?pago=aprobado&pedido=${pedido._id}`,
        failure: `${frontendUrl}/pedidos?pago=rechazado&pedido=${pedido._id}`,
        pending: `${frontendUrl}/pedidos?pago=pendiente&pedido=${pedido._id}`,
      },
      notification_url: `${backendUrl}/api/webhooks/mercadopago`,
      ...(frontendUrl.startsWith("https://") ? { auto_return: "approved" } : {}),
    };

    try {
      const preferencia = await preferenceClient.create({ body: bodyPreferencia });
      if (!preferencia?.init_point) {
        console.error("Error Mercado Pago: preferencia sin init_point:", preferencia);
        return res.status(502).json({
          mensaje: "Mercado Pago no devolvió una URL de pago de producción (init_point).",
          errorMP: preferencia,
          datosTransferencia,
        });
      }

      const qrDataUrl = await generarQrDinamico(preferencia.init_point);

      pedido.estadoPago = "pendiente";
      pedido.preferenceIdMP = preferencia.id || "";
      pedido.orderIdMP = preferencia.id || "";
      pedido.initPointMP = preferencia.init_point;
      await pedido.save();

      return res.status(200).json({
        mpConfigurado: true,
        mensaje: "Código QR y link de pago de Mercado Pago listos para escanear",
        modo: "mercadopago",
        init_point: preferencia.init_point,
        initPoint: preferencia.init_point,
        qrDataUrl,
        qrCode: qrDataUrl,
        preferenceId: pedido.preferenceIdMP,
        orderIdMP: pedido.orderIdMP,
        pedido,
        datosTransferencia,
      });
    } catch (mpError) {
      const statusMP = Number(mpError?.status || mpError?.statusCode || 502);
      const detalleErrorMP = {
        status: statusMP,
        code: mpError?.code || mpError?.error || "MP_SDK_ERROR",
        message: mpError?.message || "Error desconocido del SDK de Mercado Pago",
        cause: mpError?.cause || null,
      };
      console.error("Error SDK Mercado Pago al crear preferencia:", detalleErrorMP);
      return res.status(statusMP >= 400 && statusMP < 600 ? statusMP : 502).json({
        mensaje: `Mercado Pago rechazó la creación del pago: ${detalleErrorMP.message}`,
        errorMP: detalleErrorMP,
        datosTransferencia,
      });
    }
  } catch (error) {
    console.error("Error al procesar pago del pedido:", error);
    return res.status(500).json({
      mensaje: error?.message || "Error interno al procesar el pago del pedido",
      datosTransferencia,
    });
  }
};

export const verificarPagoPedido = async (req, res) => {
  try {
    const pedido = await Pedido.findById(req.params.id).populate("usuario", "nombre email");
    if (!pedido) {
      return res.status(404).json({ mensaje: "Pedido no encontrado" });
    }

    const esPropietario = pedido.usuario?._id?.toString() === req.user.id;
    if (req.user.rol !== "admin" && !esPropietario) {
      return res.status(403).json({
        mensaje: "No tenés permiso para verificar el pago de este pedido",
      });
    }

    if (esPedidoPagado(pedido)) {
      return res.status(200).json({
        pagado: true,
        estadoMP: "approved",
        paymentIdMP: pedido.paymentIdMP || pedido.orderIdMP || "",
        mensaje: "Ya pediste, muchas gracias por su pedido. Tu pago fue confirmado por Mercado Pago.",
        pedido,
      });
    }

    const clienteMP = crearClienteMP();
    if (!clienteMP) {
      console.warn(
        "Mercado Pago aún no configurado al verificar pago: falta MP_ACCESS_TOKEN o MERCADOPAGO_ACCESS_TOKEN"
      );
      return res.status(200).json({
        mpConfigurado: false,
        pagado: false,
        codigo: "MP_NO_CONFIGURADO",
        mensaje: "Pago automático con Mercado Pago en configuración.",
        pedido,
      });
    }

    const paymentClient = new Payment(clienteMP);
    const idPedidoStr = pedido._id.toString();
    let pagoAprobado = null;
    let ultimoPago = null;

    const paymentIdCandidato = String(
      req.query?.payment_id || req.query?.collection_id || pedido.paymentIdMP || ""
    ).trim();

    if (/^\d+$/.test(paymentIdCandidato)) {
      try {
        const pagoDirecto = await paymentClient.get({ id: paymentIdCandidato });
        if (String(pagoDirecto?.external_reference || "") === idPedidoStr) {
          ultimoPago = pagoDirecto;
          if (pagoDirecto.status === "approved") {
            pagoAprobado = pagoDirecto;
          }
        }
      } catch (errGet) {
        console.warn("No se pudo obtener payment_id directo en MP:", errGet?.message || errGet);
      }
    }

    if (!pagoAprobado) {
      try {
        const busqueda = await paymentClient.search({
          options: {
            external_reference: idPedidoStr,
            sort: "date_created",
            criteria: "desc",
          },
        });
        const resultados = Array.isArray(busqueda?.results) ? busqueda.results : [];
        pagoAprobado = resultados.find((p) => p?.status === "approved") || null;
        if (!ultimoPago && resultados.length > 0) {
          ultimoPago = resultados[0];
        }
      } catch (mpError) {
        const statusMP = Number(mpError?.status || mpError?.statusCode || 502);
        const detalleErrorMP = {
          status: statusMP,
          code: mpError?.code || mpError?.error || "MP_SDK_ERROR",
          message: mpError?.message || "Error al consultar el estado del pago en Mercado Pago",
          cause: mpError?.cause || null,
        };
        console.error("Error SDK Mercado Pago al verificar pago:", detalleErrorMP);
        return res.status(statusMP >= 400 && statusMP < 600 ? statusMP : 502).json({
          pagado: false,
          mensaje: `No se pudo consultar Mercado Pago: ${detalleErrorMP.message}`,
          errorMP: detalleErrorMP,
          pedido,
        });
      }
    }

    if (pagoAprobado) {
      await aplicarEstadoDesdePagoMP(pedido, pagoAprobado);
      return res.status(200).json({
        pagado: true,
        estadoMP: "approved",
        paymentIdMP: pedido.paymentIdMP,
        mensaje: "Ya pediste, muchas gracias por su pedido. Tu pago fue confirmado por Mercado Pago.",
        pedido,
      });
    }

    if (ultimoPago) {
      await aplicarEstadoDesdePagoMP(pedido, ultimoPago);
    }

    return res.status(200).json({
      pagado: false,
      estadoMP: ultimoPago?.status || "sin_pago",
      paymentIdMP: ultimoPago?.id ? String(ultimoPago.id) : pedido.paymentIdMP || "",
      mensaje: "Aún no se registró el pago. Por favor completá el pago y volvé a intentar.",
      pedido,
    });
  } catch (error) {
    console.error("Error al verificar pago del pedido:", error);
    return res.status(500).json({
      pagado: false,
      mensaje: error?.message || "Error interno al verificar el estado del pago",
    });
  }
};

export const recibirWebhookMP = async (req, res) => {
  try {
    const tipo = String(req.body?.type || req.query?.topic || req.query?.type || "").toLowerCase();
    const recursoId = String(
      req.body?.data?.id || req.query?.["data.id"] || req.query?.id || ""
    ).trim();

    if (!recursoId) {
      return res.status(200).json({ recibido: true });
    }

    const clienteMP = crearClienteMP();
    if (!clienteMP) {
      console.error("Webhook MP recibido pero falta MP_ACCESS_TOKEN");
      return res.status(200).json({ recibido: true });
    }

    const paymentClient = new Payment(clienteMP);

    if (tipo === "merchant_order") {
      const orden = await new MerchantOrder(clienteMP).get({ merchantOrderId: recursoId });
      const pedidoId = orden?.external_reference;
      if (!pedidoId) {
        return res.status(200).json({ recibido: true });
      }
      const pedido = await Pedido.findById(pedidoId);
      if (!pedido) {
        return res.status(200).json({ recibido: true });
      }
      const pagosOrden = Array.isArray(orden?.payments) ? orden.payments : [];
      const pagoAprobadoOrden = pagosOrden.find((p) => p?.status === "approved");
      if (pagoAprobadoOrden?.id) {
        const pagoReal = await paymentClient.get({ id: String(pagoAprobadoOrden.id) });
        const resultado = await aplicarEstadoDesdePagoMP(pedido, pagoReal);
        return res.status(200).json({ recibido: true, pedidoId, ...resultado });
      }
      return res.status(200).json({ recibido: true, pedidoId, pagado: false });
    }

    if (tipo && tipo !== "payment") {
      return res.status(200).json({ recibido: true });
    }

    const pago = await paymentClient.get({ id: recursoId });
    const pedidoId = pago?.external_reference;
    if (!pedidoId) {
      return res.status(200).json({ recibido: true });
    }

    const pedido = await Pedido.findById(pedidoId);
    if (!pedido) {
      return res.status(200).json({ recibido: true });
    }

    const resultado = await aplicarEstadoDesdePagoMP(pedido, pago);
    return res.status(200).json({ recibido: true, pedidoId, ...resultado });
  } catch (error) {
    console.error("Error al procesar webhook de Mercado Pago:", error);
    return res.status(500).json({
      mensaje: error?.message || "Error al procesar webhook de Mercado Pago",
    });
  }
};
