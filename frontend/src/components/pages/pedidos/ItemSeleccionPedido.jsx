import { Minus, Plus, Trash2 } from "lucide-react";
import { FALLBACK_PLATO, formatoMoneda } from "../../../helpers/formato";

const botonCantidad =
  "flex h-11 w-11 items-center justify-center rounded-full border border-crimson/50 text-cream transition hover:border-ember-hover hover:bg-crimson/25 hover:text-red-200 focus-visible:outline-2 focus-visible:outline-ember-hover cursor-pointer";

const ItemSeleccionPedido = ({ item, onSumar, onRestar, onQuitar }) => (
  <li className="bistro-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
    <img
      src={item.imagen || FALLBACK_PLATO}
      alt={item.nombre}
      onError={(e) => {
        e.currentTarget.onerror = null;
        e.currentTarget.src = FALLBACK_PLATO;
      }}
      className="h-24 w-full rounded-lg object-cover sm:w-24"
    />
    <div className="flex-1">
      {item.categoria && <p className="text-xs uppercase tracking-wider text-gold">{item.categoria}</p>}
      <h3 className="font-display text-lg text-cream">{item.nombre}</h3>
      <p className="text-sm text-muted">{formatoMoneda(item.precio)} c/u</p>
    </div>
    <div className="flex items-center justify-between gap-4 sm:justify-end">
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => onRestar(item._id)} aria-label={`Restar una unidad de ${item.nombre}`} className={botonCantidad}>
          <Minus size={18} />
        </button>
        <span className="w-8 text-center font-semibold text-cream" aria-live="polite">
          {item.cantidad}
        </span>
        <button type="button" onClick={() => onSumar(item)} aria-label={`Sumar una unidad de ${item.nombre}`} className={botonCantidad}>
          <Plus size={18} />
        </button>
      </div>
      <p className="min-w-24 text-right font-semibold text-gold">{formatoMoneda(item.precio * item.cantidad)}</p>
      <button
        type="button"
        onClick={() => onQuitar(item._id)}
        aria-label={`Quitar ${item.nombre} del pedido`}
        className="flex h-11 w-11 items-center justify-center rounded-full text-muted transition hover:bg-crimson/25 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-ember-hover cursor-pointer"
      >
        <Trash2 size={18} />
      </button>
    </div>
  </li>
);

export default ItemSeleccionPedido;
