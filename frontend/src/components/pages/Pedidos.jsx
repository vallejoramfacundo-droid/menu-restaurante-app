import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  LogIn,
  ReceiptText,
  ShieldCheck,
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
} from "../../helpers/pedidosApi";
import { SWAL_BISTRO, formatoFecha, formatoMoneda } from "../../helpers/formato";
import ItemSeleccionPedido from "./pedidos/ItemSeleccionPedido";

const BADGE_ESTADO = {
  pendiente: {
    texto: "Pendiente",
    clases: "border-amber-500/40 bg-amber-500/15 text-amber-200",
    Icono: Clock,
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

const Pedidos = () => {
  const { usuarioLogueado, esAdmin } = useAuth();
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

  const [notas, setNotas] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [historial, setHistorial] = useState([]);
  const [cargandoHistorial, setCargandoHistorial] = useState(false);
  const [cancelandoId, setCancelandoId] = useState(null);
  const [recargaHistorial, setRecargaHistorial] = useState(0);

  const esClienteReal = Boolean(usuarioLogueado && !esAdmin && !usuarioLogueado.esDemo);

  const recargarHistorial = useCallback(() => {
    setRecargaHistorial((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!esClienteReal) return;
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
  }, [esClienteReal, recargaHistorial]);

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
        text: "Guardamos tu selección y número de mesa para que puedas confirmar apenas ingreses.",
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

    if (usuarioLogueado.esDemo) {
      Swal.fire({
        icon: "info",
        title: "Perfil de demostración",
        text: "Para guardar pedidos reales en MongoDB Atlas, iniciá sesión con una cuenta de cliente registrada.",
        ...SWAL_BISTRO,
      });
      return;
    }

    setEnviando(true);
    try {
      const payload = {
        menus: seleccion.map((item) => ({
          menu: item._id,
          cantidad: item.cantidad,
        })),
        mesa: mesa ?? null,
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
      recargarHistorial();

      await Swal.fire({
        icon: "success",
        title: "¡Pedido confirmado!",
        text: `Tu pedido por ${formatoMoneda(data.pedido?.costoTotal ?? costoTotal)} fue enviado a cocina.`,
        ...SWAL_BISTRO,
      });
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

  if (esAdmin) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-16">
        <div className="bistro-card flex flex-col items-center gap-4 py-12 text-center">
          <ShieldCheck className="h-10 w-10 text-gold" aria-hidden="true" />
          <h1 className="font-display text-2xl font-bold text-cream">
            Vista exclusiva para clientes
          </h1>
          <p className="max-w-md text-sm text-muted">
            Las cuentas de administrador no arman pedidos, pero podés ver y gestionar todos los
            pedidos de los clientes desde el Panel de Administración.
          </p>
          <Link to="/administrador" className="btn-ember">
            Ir al Panel Admin
          </Link>
        </div>
      </section>
    );
  }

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
            Revisá los platos seleccionados, indicá tu mesa o notas para cocina y confirmá tu orden.
          </p>
        </div>

        <Link to="/" className="btn-outline-warm self-start sm:self-end text-sm px-4 py-2">
          <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
          Seguir viendo la carta
        </Link>
      </header>

      {seleccion.length === 0 ? (
        <section className="bistro-card flex flex-col items-center gap-4 py-14 text-center">
          <ShoppingBag className="h-11 w-11 text-gold/70" aria-hidden="true" />
          <div>
            <h2 className="font-display text-2xl font-semibold text-cream">
              Todavía no agregaste platos
            </h2>
            <p className="mt-1 text-sm text-muted">
              Elegí tus platos favoritos desde la carta y volvé acá para confirmar tu pedido.
            </p>
          </div>
          <Link to="/" className="btn-ember">
            Explorar la carta
          </Link>
        </section>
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
              <h2 className="font-display text-xl font-bold text-cream">
                Resumen del pedido
              </h2>

              <div>
                <label
                  htmlFor="pedido-mesa"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
                >
                  Número de mesa (opcional)
                </label>
                <select
                  id="pedido-mesa"
                  value={mesa ?? ""}
                  onChange={(e) => setMesa(e.target.value ? Number(e.target.value) : null)}
                  className="bistro-input"
                >
                  <option value="">Para retirar / Sin mesa asignada</option>
                  {Array.from({ length: 50 }, (_, idx) => idx + 1).map((num) => (
                    <option key={num} value={num}>
                      Mesa {num}
                    </option>
                  ))}
                </select>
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
                  placeholder="Ej: Punto de la carne jugoso, sin sal, aderezo aparte..."
                  className="bistro-input resize-y text-sm"
                />
                <p className="mt-1 text-right text-[11px] text-muted">
                  {notas.length}/300
                </p>
              </div>

              <div className="space-y-2 border-t border-white/10 pt-4 text-sm">
                <div className="flex justify-between text-muted">
                  <span>Platos ({totalUnidades})</span>
                  <span>{formatoMoneda(costoTotal)}</span>
                </div>
                {mesa && (
                  <div className="flex justify-between text-muted">
                    <span>Ubicación</span>
                    <span className="text-cream">Mesa {mesa}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-white/10 pt-3 font-display text-xl font-bold text-cream">
                  <span>Total</span>
                  <span className="text-gold">{formatoMoneda(costoTotal)}</span>
                </div>
              </div>

              {!usuarioLogueado && (
                <p className="flex items-start gap-2 rounded-lg border border-crimson/60 bg-crimson/20 p-3 text-xs text-cream">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-red-300" aria-hidden="true" />
                  <span>
                    Necesitás iniciar sesión como cliente para enviar tu pedido a cocina.
                  </span>
                </p>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="btn-ember w-full"
              >
                {enviando ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Confirmando pedido...
                  </>
                ) : usuarioLogueado ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Confirmar pedido
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    Iniciar sesión y confirmar
                  </>
                )}
              </button>
            </form>
          </aside>
        </div>
      )}

      {esClienteReal && (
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

                return (
                  <article
                    key={pedido._id}
                    className="bistro-card flex flex-col gap-4 p-5"
                  >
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
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${badge.clases}`}
                      >
                        <IconoEstado className="h-3.5 w-3.5" aria-hidden="true" />
                        {badge.texto}
                      </span>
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

                    <div className="mt-auto flex items-center justify-between gap-3 pt-1">
                      <p className="font-display text-lg font-bold text-gold">
                        Total: {formatoMoneda(pedido.costoTotal)}
                      </p>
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
                          Cancelar pedido
                        </button>
                      )}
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
