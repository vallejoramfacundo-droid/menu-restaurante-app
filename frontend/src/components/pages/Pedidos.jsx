import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  ExternalLink,
  Info,
  Landmark,
  Loader2,
  LogIn,
  QrCode,
  ReceiptText,
  RefreshCw,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
  XCircle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { usePedido } from "../../context/PedidoContext";
import IconoBrujulaGastronomica from "../common/IconoBrujulaGastronomica";
import {
  cancelarMiPedidoAPI,
  crearPedidoAPI,
  listarMisPedidosAPI,
  obtenerConfigPagosAPI,
  pagarPedidoAPI,
  verificarPagoPedidoAPI,
} from "../../helpers/pedidosApi";
import { SWAL_BISTRO, formatoFecha, formatoMoneda } from "../../helpers/formato";
import ItemSeleccionPedido from "./pedidos/ItemSeleccionPedido";

const MENSAJE_PAGO_NO_REGISTRADO =
  "Aún no se registró el pago. Por favor completá el pago y volvé a intentar.";

const esPedidoPagado = (pedido) =>
  Boolean(
    pedido &&
      (pedido.estado === "pagado" ||
        pedido.estadoPago === "pagado" ||
        pedido.estadoPago === "aprobado"),
  );

const BADGE_ESTADO = {
  pendiente: {
    texto: "Pendiente",
    clases: "border-amber-500/40 bg-amber-500/15 text-amber-200",
    Icono: Clock,
  },
  pagado: {
    texto: "Pagado",
    clases: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    Icono: CheckCircle2,
  },
  realizado: {
    texto: "Realizado",
    clases: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    Icono: CheckCircle2,
  },
  cancelado: {
    texto: "Cancelado",
    clases: "border-rose-500/40 bg-rose-500/15 text-rose-300",
    Icono: XCircle,
  },
};

const obtenerTransferenciaEnv = () => {
  const alias = (import.meta.env.VITE_PAGO_ALIAS || "").trim();
  const cvu = (import.meta.env.VITE_PAGO_CVU || "").trim();
  const titular = (import.meta.env.VITE_PAGO_TITULAR || "").trim();
  const entidad = (import.meta.env.VITE_PAGO_ENTIDAD || "").trim();
  if (!alias && !cvu && !titular) return null;
  return {
    ...(alias ? { alias } : {}),
    ...(cvu ? { cvu } : {}),
    ...(titular ? { titular } : {}),
    ...(entidad ? { entidad } : {}),
  };
};

const Pedidos = () => {
  const { usuarioLogueado } = useAuth();
  const {
    seleccion,
    mesa,
    setMesa,
    totalUnidades,
    costoTotal,
    agregarMenu,
    restarMenu,
    quitarMenu,
    limpiarSeleccion,
  } = usePedido();
  const navigate = useNavigate();
  const location = useLocation();

  const [notas, setNotas] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [historial, setHistorial] = useState([]);
  const [cargandoHistorial, setCargandoHistorial] = useState(false);
  const [cancelandoId, setCancelandoId] = useState(null);
  const [pagandoId, setPagandoId] = useState(null);
  const [verificandoId, setVerificandoId] = useState(null);
  const [pedidoEnCheckout, setPedidoEnCheckout] = useState(
    () => location.state?.pedidoRecienCreado || null,
  );
  const [pagoQrActivo, setPagoQrActivo] = useState(null);
  const [avisoVerificacion, setAvisoVerificacion] = useState(null);
  const [mpConfigurado, setMpConfigurado] = useState(null);
  const [datosTransferencia, setDatosTransferencia] = useState(obtenerTransferenciaEnv);
  const [copiadoCampo, setCopiadoCampo] = useState("");
  const [mensajePagoExitoso, setMensajePagoExitoso] = useState("");
  const [avisoRetornoMP, setAvisoRetornoMP] = useState(() => {
    const estadoUrl = new URLSearchParams(location.search).get("pago");
    if (estadoUrl === "pendiente") return "Tu pago en Mercado Pago quedó pendiente de acreditación.";
    if (estadoUrl === "rechazado") return "El pago en Mercado Pago no se completó. Podés reintentarlo abajo.";
    return "";
  });
  const [recargaHistorial, setRecargaHistorial] = useState(0);
  const checkoutRef = useRef(null);
  const retornoVerificadoRef = useRef(false);

  const esUsuarioReal = Boolean(usuarioLogueado && !usuarioLogueado.esDemo);

  const recargarHistorial = useCallback(() => {
    setRecargaHistorial((prev) => prev + 1);
  }, []);

  const sincronizarPedidoLocal = useCallback((pedidoActualizado) => {
    if (!pedidoActualizado?._id) return;
    setHistorial((prev) =>
      prev.map((item) => (item._id === pedidoActualizado._id ? pedidoActualizado : item)),
    );
    setPedidoEnCheckout((prev) =>
      prev?._id === pedidoActualizado._id ? pedidoActualizado : prev,
    );
  }, []);

  useEffect(() => {
    let activo = true;
    const cargarConfigPago = async () => {
      try {
        const res = await obtenerConfigPagosAPI();
        if (!res.ok) {
          if (activo) setMpConfigurado(false);
          return;
        }
        const data = await res.json().catch(() => null);
        if (!activo) return;
        const activoMP = Boolean(data?.mpConfigurado ?? data?.mercadoPagoActivo);
        setMpConfigurado(activoMP);
        if (data?.datosTransferencia) {
          setDatosTransferencia(data.datosTransferencia);
        }
      } catch {
        if (activo) setMpConfigurado(false);
      }
    };
    cargarConfigPago();
    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    if (!esUsuarioReal) return;
    let activo = true;

    const cargarHistorial = async () => {
      setCargandoHistorial(true);
      try {
        const res = await listarMisPedidosAPI();
        if (!res.ok) return;
        const data = await res.json();
        if (activo) {
          setHistorial(Array.isArray(data) ? data : data.pedidos || []);
        }
      } catch {
        // Silencioso si no hay conexión momentánea
      } finally {
        if (activo) setCargandoHistorial(false);
      }
    };

    cargarHistorial();
    return () => {
      activo = false;
    };
  }, [esUsuarioReal, recargaHistorial]);

  const manejarCopiar = async (campo, valor) => {
    try {
      await navigator.clipboard.writeText(valor);
      setCopiadoCampo(campo);
      setTimeout(() => setCopiadoCampo(""), 1800);
    } catch {
      // Ignora si el navegador no permite portapapeles
    }
  };

  const manejarSumar = (item) => {
    agregarMenu({ ...item, estado: "disponible" });
  };

  const manejarVaciar = async () => {
    const confirmacion = await Swal.fire({
      icon: "question",
      title: "¿Vaciar tu selección actual?",
      text: "Se quitarán todos los platos que aún no confirmaste.",
      showCancelButton: true,
      confirmButtonText: "Sí, vaciar",
      cancelButtonText: "Cancelar",
      ...SWAL_BISTRO,
    });
    if (confirmacion.isConfirmed) {
      limpiarSeleccion();
      setNotas("");
    }
  };

  const manejarConfirmarPedido = async (e) => {
    e.preventDefault();
    if (seleccion.length === 0) return;

    if (!usuarioLogueado) {
      const resp = await Swal.fire({
        icon: "info",
        title: "Iniciá sesión para confirmar",
        text: "Guardamos tu selección y número de mesa para que puedas confirmar y pagar apenas ingreses.",
        showCancelButton: true,
        confirmButtonText: "Ir a iniciar sesión",
        cancelButtonText: "Seguir mirando",
        ...SWAL_BISTRO,
      });
      if (resp.isConfirmed) {
        navigate("/login", { state: { from: { pathname: "/pedidos" } } });
      }
      return;
    }

    setEnviando(true);
    try {
      const payload = {
        menus: seleccion.map((item) => ({
          menu: item._id,
          cantidad: item.cantidad,
        })),
        mesa: mesa ? Number(mesa) : null,
        notas: notas.trim(),
      };

      const res = await crearPedidoAPI(payload);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const detalle = Array.isArray(data.errores)
          ? data.errores.map((err) => err.msg || err.mensaje).join(". ")
          : "";
        throw new Error(detalle || data.mensaje || "No se pudo confirmar el pedido.");
      }

      limpiarSeleccion();
      setNotas("");
      setMensajePagoExitoso("");
      if (data.pedido) {
        setPedidoEnCheckout(data.pedido);
      }
      recargarHistorial();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "No se pudo confirmar",
        text: error.message || "Error al enviar el pedido.",
        ...SWAL_BISTRO,
      });
    } finally {
      setEnviando(false);
    }
  };

  const manejarPagarPedido = useCallback(
    async (pedido, { silencioso = false } = {}) => {
      if (!pedido?._id) return;
      setPagandoId(pedido._id);
      setAvisoVerificacion(null);
      try {
        const res = await pagarPedidoAPI(pedido._id);
        const data = await res.json().catch(() => ({}));
        if (data.datosTransferencia) {
          setDatosTransferencia(data.datosTransferencia);
        }

        if (data.mpConfigurado === false || data.codigo === "MP_NO_CONFIGURADO") {
          setMpConfigurado(false);
          setPagoQrActivo(null);
          const pedidoBase = data.pedido || pedido;
          sincronizarPedidoLocal(pedidoBase);
          setPedidoEnCheckout(pedidoBase);
          if (!silencioso) {
            setTimeout(() => {
              checkoutRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }, 80);
          }
          return;
        }

        if (!res.ok) {
          if (data.errorMP) console.error("Error Mercado Pago:", data.errorMP);
          const detalleMP = data.errorMP?.message ? ` (${data.errorMP.message})` : "";
          throw new Error(
            data.mensaje || `No se pudo iniciar el pago en Mercado Pago.${detalleMP}`,
          );
        }

        const pedidoActualizado = data.pedido || pedido;
        sincronizarPedidoLocal(pedidoActualizado);

        if (data.pagado || data.modo === "pagado" || esPedidoPagado(pedidoActualizado)) {
          setPagoQrActivo(null);
          setPedidoEnCheckout(null);
          setAvisoRetornoMP("");
          setMensajePagoExitoso(
            data.mensaje || "Ya pediste, muchas gracias por su pedido. Tu pago fue confirmado.",
          );
          recargarHistorial();
          return;
        }

        const initPoint = data.init_point || data.initPoint || "";
        const qrDataUrl = data.qrDataUrl || data.qrCode || "";
        setPedidoEnCheckout(pedidoActualizado);
        setPagoQrActivo({
          pedidoId: pedidoActualizado._id,
          qrDataUrl,
          initPoint,
          preferenceId: data.preferenceId || data.orderIdMP || "",
        });
        setAvisoRetornoMP("");
        recargarHistorial();
        if (!silencioso) {
          setTimeout(() => {
            checkoutRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 80);
        }
      } catch (error) {
        if (!silencioso) {
          Swal.fire({
            icon: "error",
            title: "No se pudo generar el pago",
            text: error.message || "Error al conectar con Mercado Pago.",
            ...SWAL_BISTRO,
          });
        }
      } finally {
        setPagandoId(null);
      }
    },
    [recargarHistorial, sincronizarPedidoLocal],
  );

  const manejarVerificarPago = useCallback(
    async (pedido, { paymentId = "", silencioso = false } = {}) => {
      if (!pedido?._id) return;
      setVerificandoId(pedido._id);
      setAvisoVerificacion(null);
      try {
        const res = await verificarPagoPedidoAPI(pedido._id, { paymentId });
        const data = await res.json().catch(() => ({}));

        if (data.mpConfigurado === false || data.codigo === "MP_NO_CONFIGURADO") {
          setMpConfigurado(false);
          return;
        }

        if (!res.ok) {
          if (data.errorMP) console.error("Error verificación Mercado Pago:", data.errorMP);
          const mensajeError =
            data.mensaje || "No se pudo verificar el estado del pago en Mercado Pago.";
          setAvisoVerificacion({ tipo: "error", texto: mensajeError });
          if (!silencioso) {
            Swal.fire({
              icon: "error",
              title: "No se pudo verificar el pago",
              text: mensajeError,
              ...SWAL_BISTRO,
            });
          }
          return;
        }

        if (data.pedido) {
          sincronizarPedidoLocal(data.pedido);
        }

        if (data.pagado && data.estadoMP === "approved") {
          setPagoQrActivo((prev) => (prev?.pedidoId === pedido._id ? null : prev));
          setPedidoEnCheckout((prev) => (prev?._id === pedido._id ? null : prev));
          setAvisoRetornoMP("");
          setAvisoVerificacion(null);
          const textoOk =
            data.mensaje ||
            "Ya pediste, muchas gracias por su pedido. Tu pago fue confirmado por Mercado Pago.";
          setMensajePagoExitoso(textoOk);
          recargarHistorial();
          if (!silencioso) {
            Swal.fire({
              icon: "success",
              title: "Pago confirmado",
              text: textoOk,
              ...SWAL_BISTRO,
            });
          }
          return;
        }

        const textoPendiente = data.mensaje || MENSAJE_PAGO_NO_REGISTRADO;
        setAvisoVerificacion({
          tipo: "pendiente",
          texto: textoPendiente,
          pedidoId: pedido._id,
        });
        if (!silencioso) {
          Swal.fire({
            icon: "info",
            title: "Pago aún no acreditado",
            text: textoPendiente,
            ...SWAL_BISTRO,
          });
        }
      } catch (error) {
        const textoError = error.message || "Error al consultar el estado del pago.";
        setAvisoVerificacion({ tipo: "error", texto: textoError, pedidoId: pedido._id });
        if (!silencioso) {
          Swal.fire({
            icon: "error",
            title: "Error de conexión",
            text: textoError,
            ...SWAL_BISTRO,
          });
        }
      } finally {
        setVerificandoId(null);
      }
    },
    [recargarHistorial, sincronizarPedidoLocal],
  );

  useEffect(() => {
    if (!esUsuarioReal || retornoVerificadoRef.current) return;
    const params = new URLSearchParams(location.search);
    const pedidoIdUrl = params.get("pedido");
    const paymentIdUrl = params.get("payment_id") || params.get("collection_id") || "";
    if (!pedidoIdUrl) return;
    retornoVerificadoRef.current = true;

    let activo = true;
    const verificarRetorno = async () => {
      try {
        const res = await verificarPagoPedidoAPI(pedidoIdUrl, { paymentId: paymentIdUrl });
        const data = await res.json().catch(() => ({}));
        if (!activo || !res.ok) return;
        if (data.pedido) {
          sincronizarPedidoLocal(data.pedido);
        }
        if (data.pagado && data.estadoMP === "approved") {
          setPagoQrActivo((prev) => (prev?.pedidoId === pedidoIdUrl ? null : prev));
          setPedidoEnCheckout((prev) => (prev?._id === pedidoIdUrl ? null : prev));
          setAvisoRetornoMP("");
          setAvisoVerificacion(null);
          setMensajePagoExitoso(
            data.mensaje ||
              "Ya pediste, muchas gracias por su pedido. Tu pago fue confirmado por Mercado Pago.",
          );
          recargarHistorial();
        } else {
          setAvisoVerificacion({
            tipo: "pendiente",
            texto: data.mensaje || MENSAJE_PAGO_NO_REGISTRADO,
            pedidoId: pedidoIdUrl,
          });
        }
      } catch {
        // Silencioso en retorno automático; el usuario puede pulsar Verificar pago
      }
    };
    verificarRetorno();
    return () => {
      activo = false;
    };
  }, [esUsuarioReal, location.search, recargarHistorial, sincronizarPedidoLocal]);

  useEffect(() => {
    const pedidoId = pedidoEnCheckout?._id;
    if (!esUsuarioReal || mpConfigurado !== true || !pedidoId || esPedidoPagado(pedidoEnCheckout)) {
      return;
    }
    if (pagoQrActivo?.pedidoId === pedidoId) return;

    let activo = true;
    const prepararQrInicial = async () => {
      try {
        const res = await pagarPedidoAPI(pedidoId);
        const data = await res.json().catch(() => ({}));
        if (!activo) return;
        if (data.datosTransferencia) {
          setDatosTransferencia(data.datosTransferencia);
        }
        if (data.mpConfigurado === false || data.codigo === "MP_NO_CONFIGURADO") {
          setMpConfigurado(false);
          return;
        }
        if (!res.ok) return;
        const pedidoActualizado = data.pedido || pedidoEnCheckout;
        sincronizarPedidoLocal(pedidoActualizado);
        if (data.pagado || data.modo === "pagado" || esPedidoPagado(pedidoActualizado)) {
          setPagoQrActivo(null);
          setPedidoEnCheckout(null);
          setMensajePagoExitoso(
            data.mensaje || "Ya pediste, muchas gracias por su pedido. Tu pago fue confirmado.",
          );
          recargarHistorial();
          return;
        }
        const qrDataUrl = data.qrDataUrl || data.qrCode || "";
        const initPoint = data.init_point || data.initPoint || "";
        if (qrDataUrl || initPoint) {
          setPagoQrActivo({
            pedidoId,
            qrDataUrl,
            initPoint,
            preferenceId: data.preferenceId || data.orderIdMP || "",
          });
        }
      } catch {
        // Si falla la carga automática, el usuario puede pulsar Generar QR
      }
    };
    prepararQrInicial();
    return () => {
      activo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [esUsuarioReal, mpConfigurado, pedidoEnCheckout?._id]);

  const manejarCancelarPedido = async (pedido) => {
    const confirmacion = await Swal.fire({
      icon: "warning",
      title: "¿Cancelar este pedido?",
      text: `Pedido #${pedido._id.slice(-6).toUpperCase()} por ${formatoMoneda(pedido.costoTotal)}.`,
      showCancelButton: true,
      confirmButtonText: "Sí, cancelar",
      cancelButtonText: "Volver",
      ...SWAL_BISTRO,
    });
    if (!confirmacion.isConfirmed) return;

    setCancelandoId(pedido._id);
    try {
      const res = await cancelarMiPedidoAPI(pedido._id);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.mensaje || "No se pudo cancelar el pedido.");
      }
      if (pedidoEnCheckout?._id === pedido._id) {
        setPedidoEnCheckout(null);
      }
      recargarHistorial();
      Swal.fire({
        icon: "success",
        title: "Pedido cancelado",
        timer: 1400,
        showConfirmButton: false,
        ...SWAL_BISTRO,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message || "No se pudo cancelar el pedido.",
        ...SWAL_BISTRO,
      });
    } finally {
      setCancelandoId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:py-12">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            <IconoBrujulaGastronomica className="h-5 w-5 shrink-0 text-ember-hover" />
            Para compartir y disfrutar
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-cream sm:text-4xl">
            Mi Pedido
          </h1>
          <p className="mt-1 text-sm text-muted">
            Revisá los platos seleccionados, confirmá tu orden y abonala desde el checkout o por
            transferencia con Alias/CVU.
          </p>
        </div>

        <Link to="/carta" className="btn-outline-warm self-start sm:self-end text-sm px-4 py-2">
          <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
          Seguir viendo la carta
        </Link>
      </header>

      {mensajePagoExitoso && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-start justify-between gap-4 rounded-2xl border-2 border-emerald-500/60 bg-emerald-950/50 p-5 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" aria-hidden="true" />
            <div>
              <p className="font-display text-xl font-bold text-white">{mensajePagoExitoso}</p>
              <p className="mt-0.5 text-sm text-emerald-200">
                Tu pago fue registrado correctamente y el pedido ya está en cocina.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMensajePagoExitoso("")}
            className="rounded-lg border border-emerald-400/40 px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/20 cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      )}

      {avisoRetornoMP && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-amber-500/50 bg-amber-950/40 p-4 text-sm text-amber-100 sm:flex-row sm:items-center"
        >
          <span>{avisoRetornoMP}</span>
          <button
            type="button"
            onClick={() => setAvisoRetornoMP("")}
            className="rounded-lg border border-amber-400/40 px-3 py-1 text-xs font-semibold hover:bg-amber-500/20 cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Checkout y Pago del pedido */}
      {pedidoEnCheckout && !esPedidoPagado(pedidoEnCheckout) && (
        <section
          ref={checkoutRef}
          aria-label="Checkout y pago del pedido"
          className="bistro-card border-crimson/65 bg-card/95 space-y-5 p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-ember-hover">
                Pedido registrado · #{pedidoEnCheckout._id.slice(-6).toUpperCase()}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-cream">
                {mpConfigurado === true
                  ? "Pagar con QR de Mercado Pago"
                  : "Checkout y pago del pedido"}
              </h2>
              <p className="text-xs text-muted">
                Total a abonar:{" "}
                <strong className="text-cream">
                  {formatoMoneda(pedidoEnCheckout.costoTotal)}
                </strong>
                {pedidoEnCheckout.mesa ? ` · Mesa ${pedidoEnCheckout.mesa}` : " · Para retirar"}
              </p>
            </div>
            {mpConfigurado === true ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={pagandoId === pedidoEnCheckout._id}
                  onClick={() => manejarPagarPedido(pedidoEnCheckout)}
                  className="btn-ember px-5 py-2.5 text-sm cursor-pointer"
                >
                  {pagandoId === pedidoEnCheckout._id ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Generando QR...
                    </>
                  ) : (
                    <>
                      <QrCode className="h-4 w-4" aria-hidden="true" />
                      {pagoQrActivo?.pedidoId === pedidoEnCheckout._id
                        ? "Regenerar QR"
                        : `Pagar pedido (${formatoMoneda(pedidoEnCheckout.costoTotal)})`}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={verificandoId === pedidoEnCheckout._id}
                  onClick={() => manejarVerificarPago(pedidoEnCheckout)}
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-5 py-2.5 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/25 disabled:opacity-50 cursor-pointer"
                >
                  {verificandoId === pedidoEnCheckout._id ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Verificando pago...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      Verificar pago / Ya pagué
                    </>
                  )}
                </button>
              </div>
            ) : mpConfigurado === false ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-muted">
                <Info className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                Pago automático con Mercado Pago en configuración
              </span>
            ) : null}
          </div>

          {mpConfigurado === false && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border border-white/15 bg-espresso/80 p-4 text-sm text-cream/90"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold text-cream">
                  Pago automático con Mercado Pago en configuración
                </p>
                <p className="text-xs text-muted">
                  Tu pedido ya quedó registrado. Podés abonarlo mediante transferencia bancaria con
                  los datos de respaldo o directamente en caja al momento de retirar.
                </p>
              </div>
            </div>
          )}

          {avisoVerificacion && mpConfigurado === true && (
            <div
              role="alert"
              className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
                avisoVerificacion.tipo === "error"
                  ? "border-rose-500/50 bg-rose-950/40 text-rose-200"
                  : "border-amber-500/50 bg-amber-950/40 text-amber-100"
              }`}
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold">{avisoVerificacion.texto}</p>
                {avisoVerificacion.tipo === "pendiente" && (
                  <p className="text-xs opacity-85">
                    El pedido solo cambia a <strong>Pagado</strong> cuando Mercado Pago acredita el
                    cobro en estado <code>approved</code>.
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Bloque QR solo cuando Mercado Pago está activo */}
            {mpConfigurado !== false && (
              <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-crimson/40 bg-espresso/90 p-5 text-center lg:col-span-5">
                {mpConfigurado === null || pagandoId === pedidoEnCheckout._id ? (
                  <div className="flex flex-col items-center gap-3 py-10 text-sm text-muted">
                    <Loader2 className="h-8 w-8 animate-spin text-ember-hover" aria-hidden="true" />
                    <p>
                      {mpConfigurado === null
                        ? "Verificando medios de pago disponibles..."
                        : "Generando código QR dinámico en Mercado Pago..."}
                    </p>
                  </div>
                ) : pagoQrActivo?.pedidoId === pedidoEnCheckout._id && pagoQrActivo.qrDataUrl ? (
                  <>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                      Escaneá con la app de Mercado Pago o la cámara
                    </p>
                    <div className="rounded-2xl bg-white p-3 shadow-lg shadow-black/50">
                      <img
                        src={pagoQrActivo.qrDataUrl}
                        alt={`Código QR de pago de Mercado Pago para pedido ${pedidoEnCheckout._id.slice(-6).toUpperCase()}`}
                        className="h-56 w-56 object-contain"
                      />
                    </div>
                    <div className="flex w-full flex-col gap-2">
                      {pagoQrActivo.initPoint && (
                        <a
                          href={pagoQrActivo.initPoint}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-outline-warm w-full justify-center py-2.5 text-xs"
                        >
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                          Abrir checkout de Mercado Pago en otra pestaña
                        </a>
                      )}
                      <button
                        type="button"
                        disabled={verificandoId === pedidoEnCheckout._id}
                        onClick={() => manejarVerificarPago(pedidoEnCheckout)}
                        className="btn-ember w-full justify-center py-2.5 text-xs cursor-pointer"
                      >
                        {verificandoId === pedidoEnCheckout._id ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            Consultando a Mercado Pago...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            Verificar pago / Ya pagué
                          </>
                        )}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-3 py-6">
                    <QrCode className="h-12 w-12 text-ember-hover/80" aria-hidden="true" />
                    <p className="text-sm font-medium text-cream">
                      Generá tu código QR dinámico de Mercado Pago
                    </p>
                    <p className="text-xs text-muted">
                      Una vez que escanees y pagues, tocá{" "}
                      <strong className="text-cream">Verificar pago / Ya pagué</strong> para
                      confirmar la acreditación real.
                    </p>
                    <button
                      type="button"
                      disabled={pagandoId === pedidoEnCheckout._id}
                      onClick={() => manejarPagarPedido(pedidoEnCheckout)}
                      className="btn-ember mt-1 px-5 py-2.5 text-xs cursor-pointer"
                    >
                      <QrCode className="h-4 w-4" aria-hidden="true" />
                      Generar código QR ahora
                    </button>
                  </div>
                )}
              </div>
            )}

            <div
              className={`space-y-4 ${
                mpConfigurado === false
                  ? "lg:col-span-12 grid grid-cols-1 gap-4 md:grid-cols-2 md:space-y-0"
                  : "lg:col-span-7"
              }`}
            >
              <div className="rounded-xl border border-white/10 bg-espresso/80 p-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Detalle de tu orden
                </p>
                <ul className="space-y-1.5 text-sm">
                  {(pedidoEnCheckout.menus || []).map((item, idx) => (
                    <li key={`${item.menu}-${idx}`} className="flex justify-between gap-2 text-cream">
                      <span>
                        <strong className="text-ember-hover">{item.cantidad}×</strong> {item.nombre}
                      </span>
                      <span className="text-muted">
                        {formatoMoneda(item.precioUnitario * item.cantidad)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {(datosTransferencia || mpConfigurado === false) && (
                <div className="rounded-xl border border-crimson/55 bg-espresso/90 p-5 space-y-3">
                  <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-red-200">
                    <Landmark className="h-4 w-4 text-ember-hover" aria-hidden="true" />
                    Transferencia bancaria (respaldo)
                  </p>
                  {datosTransferencia ? (
                    <dl className="space-y-2.5 text-xs">
                      {datosTransferencia.alias && (
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-muted">Alias</dt>
                          <dd className="flex items-center gap-1.5 font-mono text-cream">
                            {datosTransferencia.alias}
                            <button
                              type="button"
                              onClick={() => manejarCopiar("alias", datosTransferencia.alias)}
                              aria-label="Copiar Alias"
                              className="rounded border border-white/15 p-1 text-muted hover:text-cream cursor-pointer"
                            >
                              {copiadoCampo === "alias" ? (
                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </dd>
                        </div>
                      )}
                      {datosTransferencia.cvu && (
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-muted">CVU</dt>
                          <dd className="flex items-center gap-1.5 font-mono text-cream">
                            {datosTransferencia.cvu}
                            <button
                              type="button"
                              onClick={() => manejarCopiar("cvu", datosTransferencia.cvu)}
                              aria-label="Copiar CVU"
                              className="rounded border border-white/15 p-1 text-muted hover:text-cream cursor-pointer"
                            >
                              {copiadoCampo === "cvu" ? (
                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </dd>
                        </div>
                      )}
                      {(datosTransferencia.titular || datosTransferencia.entidad) && (
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-muted">Titular / Entidad</dt>
                          <dd className="text-cream">
                            {[datosTransferencia.titular, datosTransferencia.entidad]
                              .filter(Boolean)
                              .join(" · ")}
                          </dd>
                        </div>
                      )}
                    </dl>
                  ) : (
                    <p className="text-xs leading-relaxed text-muted">
                      Consultá el Alias y CVU vigente en caja o al retirar tu pedido{" "}
                      <strong className="text-cream">
                        #{pedidoEnCheckout._id.slice(-6).toUpperCase()}
                      </strong>
                      . También podés abonar en el local en efectivo o transferencia.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {seleccion.length === 0 ? (
        !pedidoEnCheckout && (
          <section className="bistro-card flex flex-col items-center gap-4 py-14 text-center">
            <ShoppingBag className="h-11 w-11 text-gold/70" aria-hidden="true" />
            <div>
              <h2 className="font-display text-2xl font-semibold text-cream">
                Todavía no agregaste platos
              </h2>
              <p className="mt-1 text-sm text-muted">
                Elegí tus platos favoritos desde la carta y volvé acá para confirmar y pagar tu
                pedido.
              </p>
            </div>
            <Link to="/carta" className="btn-ember">
              Explorar la carta
            </Link>
          </section>
        )
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section aria-label="Platos seleccionados" className="space-y-4 lg:col-span-8">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-cream">
                Selección actual ({totalUnidades}{" "}
                {totalUnidades === 1 ? "unidad" : "unidades"})
              </h2>
              <button
                type="button"
                onClick={manejarVaciar}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-rose-400 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Vaciar selección
              </button>
            </div>

            <ul className="space-y-3">
              {seleccion.map((item) => (
                <ItemSeleccionPedido
                  key={item._id}
                  item={item}
                  onSumar={manejarSumar}
                  onRestar={restarMenu}
                  onQuitar={quitarMenu}
                />
              ))}
            </ul>
          </section>

          <aside className="lg:col-span-4">
            <form
              onSubmit={manejarConfirmarPedido}
              className="bistro-card sticky top-24 space-y-5 p-6"
            >
              <h2 className="font-display text-xl font-bold text-cream">Resumen del pedido</h2>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="pedido-mesa"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
                  >
                    Número de mesa (opcional)
                  </label>
                  <input
                    id="pedido-mesa"
                    type="number"
                    min={1}
                    max={50}
                    value={mesa ?? ""}
                    onChange={(e) => setMesa(e.target.value)}
                    placeholder="Ej: 4 (dejar vacío para retirar)"
                    className="bistro-input"
                  />
                </div>

                <div>
                  <label
                    htmlFor="pedido-notas"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
                  >
                    Notas para cocina (opcional)
                  </label>
                  <textarea
                    id="pedido-notas"
                    rows={3}
                    maxLength={300}
                    value={notas}
                    onChange={(e) => setNotas(e.target.value)}
                    placeholder="Ej: carne bien cocida, sin sal, salsa aparte..."
                    className="bistro-input resize-none"
                  />
                  <p className="mt-1 text-right text-[11px] text-muted">{notas.length}/300</p>
                </div>
              </div>

              <div className="space-y-2 border-t border-white/10 pt-4 text-sm">
                <div className="flex justify-between text-muted">
                  <span>Platos ({totalUnidades})</span>
                  <span className="text-cream">{formatoMoneda(costoTotal)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Modalidad</span>
                  <span className="text-cream">{mesa ? `Mesa ${mesa}` : "Retiro en local"}</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-3 font-display text-xl font-bold text-cream">
                  <span>Total</span>
                  <span className="text-gold">{formatoMoneda(costoTotal)}</span>
                </div>
              </div>

              {!usuarioLogueado && (
                <p className="flex items-start gap-2 rounded-lg border border-crimson/60 bg-crimson/20 p-3 text-xs text-cream">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-red-300" aria-hidden="true" />
                  <span>Iniciá sesión para registrar tu pedido y pasar al pago online.</span>
                </p>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="btn-ember w-full cursor-pointer"
              >
                {enviando ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Registrando pedido...
                  </>
                ) : usuarioLogueado ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Confirmar pedido y continuar al pago
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    Iniciar sesión y pedir
                  </>
                )}
              </button>
            </form>
          </aside>
        </div>
      )}

      {esUsuarioReal && (
        <section aria-label="Historial de pedidos" className="space-y-4 border-t border-white/10 pt-8">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-bold text-cream flex items-center gap-2">
              <ReceiptText className="h-5 w-5 text-gold" aria-hidden="true" />
              Mis pedidos anteriores
            </h2>
            <span className="text-xs text-muted">
              {historial.length} {historial.length === 1 ? "pedido" : "pedidos"}
            </span>
          </div>

          {cargandoHistorial ? (
            <div className="bistro-card flex items-center justify-center gap-2 py-10 text-sm text-muted">
              <Loader2 className="h-5 w-5 animate-spin text-gold" aria-hidden="true" />
              Cargando tus pedidos...
            </div>
          ) : historial.length === 0 ? (
            <div className="bistro-card py-10 text-center text-sm text-muted">
              Aún no tenés pedidos confirmados en tu historial.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {historial.map((pedido) => {
                const badge = BADGE_ESTADO[pedido.estado] || BADGE_ESTADO.pendiente;
                const IconoEstado = badge.Icono;
                const cancelando = cancelandoId === pedido._id;
                const pagando = pagandoId === pedido._id;
                const verificando = verificandoId === pedido._id;
                const pagado = esPedidoPagado(pedido);

                return (
                  <article key={pedido._id} className="bistro-card flex flex-col gap-4 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                          Pedido #{pedido._id.slice(-6).toUpperCase()}
                        </p>
                        <p className="text-xs text-muted">
                          {formatoFecha(pedido.fecha || pedido.createdAt)}
                          {pedido.mesa ? ` · Mesa ${pedido.mesa}` : " · Para retirar"}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                            pagado
                              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                              : "border-crimson/60 bg-crimson/20 text-red-200"
                          }`}
                        >
                          <CreditCard className="h-3 w-3" aria-hidden="true" />
                          {pagado ? "Pagado" : "Pago pendiente"}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${badge.clases}`}
                        >
                          <IconoEstado className="h-3.5 w-3.5" aria-hidden="true" />
                          {badge.texto}
                        </span>
                      </div>
                    </div>

                    <ul className="space-y-1.5 border-y border-white/10 py-3 text-sm">
                      {(pedido.menus || []).map((item, idx) => (
                        <li
                          key={`${pedido._id}-${item.menu}-${idx}`}
                          className="flex items-center justify-between gap-2 text-cream"
                        >
                          <span className="truncate">
                            <span className="font-semibold text-gold">{item.cantidad}×</span>{" "}
                            {item.nombre}
                          </span>
                          <span className="shrink-0 text-muted">
                            {formatoMoneda(item.precioUnitario * item.cantidad)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {pedido.notas && (
                      <p className="rounded-lg bg-espresso/60 px-3 py-2 text-xs text-muted">
                        <strong className="text-cream">Notas:</strong> {pedido.notas}
                      </p>
                    )}

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
                      <p className="font-display text-lg font-bold text-gold">
                        Total: {formatoMoneda(pedido.costoTotal)}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {pedido.estado === "pendiente" && !pagado && mpConfigurado === true && (
                          <>
                            <button
                              type="button"
                              disabled={pagando}
                              onClick={() => manejarPagarPedido(pedido)}
                              className="btn-ember px-3 py-1.5 text-xs cursor-pointer"
                            >
                              {pagando ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              ) : (
                                <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              Pagar con QR
                            </button>
                            <button
                              type="button"
                              disabled={verificando}
                              onClick={() => manejarVerificarPago(pedido)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25 disabled:opacity-50 cursor-pointer"
                            >
                              {verificando ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              ) : (
                                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              Verificar pago / Ya pagué
                            </button>
                          </>
                        )}
                        {pedido.estado === "pendiente" && !pagado && mpConfigurado === false && (
                          <button
                            type="button"
                            onClick={() => {
                              setPedidoEnCheckout(pedido);
                              setTimeout(() => {
                                checkoutRef.current?.scrollIntoView({
                                  behavior: "smooth",
                                  block: "start",
                                });
                              }, 60);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-cream transition hover:border-crimson hover:bg-crimson/20 cursor-pointer"
                          >
                            <Landmark className="h-3.5 w-3.5 text-ember-hover" aria-hidden="true" />
                            Ver datos de transferencia
                          </button>
                        )}
                        {pedido.estado === "pendiente" && (
                          <button
                            type="button"
                            disabled={cancelando}
                            onClick={() => manejarCancelarPedido(pedido)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50 cursor-pointer"
                          >
                            {cancelando ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            Cancelar
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default Pedidos;
