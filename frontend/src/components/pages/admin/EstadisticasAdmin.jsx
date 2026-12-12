import { useMemo } from "react";
import { CheckCircle2, Clock, Crown, Flame, Wallet } from "lucide-react";
import { formatoMoneda } from "../../../helpers/formato";

const mayorPor = (lista, campo) =>
  lista.reduce((mejor, actual) => ((actual[campo] || 0) > (mejor?.[campo] || 0) ? actual : mejor), null);

const Tarjeta = ({ icono: Icono, titulo, valor, detalle, className = "" }) => (
  <article className={`bistro-card flex flex-col gap-2 p-4 ${className}`}>
    <div className="flex items-center gap-2 text-sm text-muted">
      <Icono size={18} className="text-gold" aria-hidden="true" />
      <h3>{titulo}</h3>
    </div>
    <p className="font-display text-2xl text-cream break-words">{valor}</p>
    {detalle && <p className="text-xs text-muted">{detalle}</p>}
  </article>
);

const EstadisticasAdmin = ({ pedidos = [], menus = [], usuarios = [] }) => {
  const { pendientes, realizados, valorActivos } = useMemo(
    () =>
      pedidos.reduce(
        (total, { estado, costoTotal }) =>
          estado === "cancelado"
            ? total
            : {
                pendientes: total.pendientes + (estado === "pendiente"),
                realizados: total.realizados + (estado === "realizado"),
                valorActivos: total.valorActivos + (costoTotal || 0),
              },
        { pendientes: 0, realizados: 0, valorActivos: 0 },
      ),
    [pedidos],
  );
  const platoTop = useMemo(() => mayorPor(menus, "vecesPedido"), [menus]);
  const clienteTop = useMemo(() => mayorPor(usuarios.filter((u) => u.rol === "cliente"), "cantidadPedidos"), [usuarios]);

  return (
    <section aria-label="Estadísticas del restaurante" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <Tarjeta icono={Clock} titulo="Pendientes" valor={pendientes} />
      <Tarjeta icono={CheckCircle2} titulo="Realizados" valor={realizados} />
      <Tarjeta icono={Wallet} titulo="Valor de pedidos activos" valor={formatoMoneda(valorActivos)} className="col-span-2" />
      <Tarjeta
        icono={Flame}
        titulo="Plato más pedido"
        valor={platoTop?.nombre ?? "Sin datos aún"}
        detalle={platoTop && `${platoTop.vecesPedido} pedidos`}
        className="lg:col-span-2"
      />
      <Tarjeta
        icono={Crown}
        titulo="Cliente con más pedidos"
        valor={clienteTop?.nombre ?? "Sin datos aún"}
        detalle={clienteTop && `${clienteTop.cantidadPedidos} pedidos`}
        className="lg:col-span-2"
      />
    </section>
  );
};

export default EstadisticasAdmin;
