import { useMemo, useState } from "react";
import Swal from "sweetalert2";
import {
  CheckCircle2,
  Clock,
  Loader2,
  ReceiptText,
  User,
  XCircle,
} from "lucide-react";
import { cambiarEstadoPedidoAPI } from "../../../helpers/pedidosApi";
import { SWAL_BISTRO, formatoFecha, formatoMoneda } from "../../../helpers/formato";

const ESTADOS = [
  { valor: "todos", etiqueta: "Todos" },
  { valor: "pendiente", etiqueta: "Pendientes" },
  { valor: "pagado", etiqueta: "Pagados" },
  { valor: "realizado", etiqueta: "Realizados" },
  { valor: "cancelado", etiqueta: "Cancelados" },
];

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

const TabPedidosAdmin = ({ pedidos = [], onRecargar }) => {
  const [estadoFiltro, setEstadoFiltro] = useState("todos");
  const [procesandoId, setProcesandoId] = useState(null);

  const pedidosFiltrados = useMemo(() => {
    if (estadoFiltro === "todos") return pedidos;
    return pedidos.filter((p) => p.estado === estadoFiltro);
  }, [pedidos, estadoFiltro]);

  const manejarCambioEstado = async (pedido, nuevoEstado) => {
    if (pedido.estado === nuevoEstado) return;
    setProcesandoId(pedido._id);
    try {
      const res = await cambiarEstadoPedidoAPI(pedido._id, nuevoEstado);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.mensaje || "No se pudo actualizar el estado del pedido.");
      }
      onRecargar();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "No se pudo actualizar",
        text: error.message || "Error al cambiar el estado del pedido.",
        ...SWAL_BISTRO,
      });
    } finally {
      setProcesandoId(null);
    }
  };

  return (
    <section aria-label="Gestión de pedidos" className="space-y-4">
      <div className="bistro-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar pedidos por estado">
          {ESTADOS.map((op) => {
            const activo = estadoFiltro === op.valor;
            return (
              <button
                key={op.valor}
                type="button"
                aria-pressed={activo}
                onClick={() => setEstadoFiltro(op.valor)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  activo
                    ? "border-ember bg-ember text-white shadow-sm shadow-crimson/40 hover:bg-ember-hover"
                    : "border-white/15 bg-input text-muted hover:border-crimson hover:text-cream"
                }`}
              >
                {op.etiqueta}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-muted">
          Mostrando <span className="font-semibold text-cream">{pedidosFiltrados.length}</span> de{" "}
          {pedidos.length} pedidos
        </p>
      </div>

      {pedidosFiltrados.length === 0 ? (
        <div className="bistro-card flex flex-col items-center gap-2 py-12 text-center text-sm text-muted">
          <ReceiptText className="h-8 w-8 text-gold/60" aria-hidden="true" />
          <p>No hay pedidos para mostrar con este filtro.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {pedidosFiltrados.map((pedido) => {
            const badge = BADGE_ESTADO[pedido.estado] || BADGE_ESTADO.pendiente;
            const IconoEstado = badge.Icono;
            const ocupado = procesandoId === pedido._id;

            return (
              <article key={pedido._id} className="bistro-card flex flex-col gap-4 p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                      Pedido #{pedido._id.slice(-6).toUpperCase()}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-cream">
                      <User className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                      {pedido.usuario?.nombre || "Cliente"}
                      {pedido.usuario?.email && (
                        <span className="text-xs font-normal text-muted">
                          ({pedido.usuario.email})
                        </span>
                      )}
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

                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="font-display text-lg font-bold text-gold">
                    {formatoMoneda(pedido.costoTotal)}
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    {pedido.estado !== "realizado" && (
                      <button
                        type="button"
                        disabled={ocupado}
                        onClick={() => manejarCambioEstado(pedido, "realizado")}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25 disabled:opacity-50 cursor-pointer"
                      >
                        {ocupado ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        Marcar realizado
                      </button>
                    )}
                    {pedido.estado !== "pendiente" && (
                      <button
                        type="button"
                        disabled={ocupado}
                        onClick={() => manejarCambioEstado(pedido, "pendiente")}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/15 disabled:opacity-50 cursor-pointer"
                      >
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        Pendiente
                      </button>
                    )}
                    {pedido.estado !== "cancelado" && (
                      <button
                        type="button"
                        disabled={ocupado}
                        onClick={() => manejarCambioEstado(pedido, "cancelado")}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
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
  );
};

export default TabPedidosAdmin;
