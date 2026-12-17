import { Minus, Plus } from "lucide-react";
import { FALLBACK_PLATO, formatoMoneda } from "../../../helpers/formato";

const TarjetaPlato = ({ menu, cantidadEnPedido, esAdmin, onAgregar, onRestar }) => {
  const idMenu = menu._id ?? menu.id;
  const disponible = menu.estado === "disponible";

  return (
    <article
      className={`bistro-card flex flex-col overflow-hidden p-0 transition hover:border-ember-hover/70 hover:shadow-crimson/20 ${
        !disponible ? "opacity-75" : ""
      }`}
    >
      <div className="relative h-48 overflow-hidden bg-input">
        <img
          src={menu.imagen || FALLBACK_PLATO}
          alt={menu.nombre}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_PLATO;
          }}
          className="h-full w-full object-cover transition duration-300 hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full border border-crimson/70 bg-espresso/90 px-3 py-1 text-xs font-semibold text-red-200 backdrop-blur-xs">
          {menu.categoria}
        </span>
        {!disponible && (
          <span className="absolute right-3 top-3 rounded-full border border-ember/60 bg-espresso/90 px-3 py-1 text-xs font-semibold text-red-300">
            Sin stock
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h2 className="font-display text-xl font-bold text-cream">{menu.nombre}</h2>
          <p className="mt-1.5 line-clamp-3 text-sm text-muted">{menu.detalle}</p>
        </div>

        {Array.isArray(menu.etiquetas) && menu.etiquetas.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {menu.etiquetas.map((et) => (
              <span
                key={et}
                className="rounded-full border border-crimson/65 bg-crimson/20 px-2.5 py-0.5 text-[11px] font-medium text-red-200"
              >
                {et}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-4">
          <p className="font-display text-xl font-bold text-gold">
            {formatoMoneda(menu.precio)}
          </p>

          {!esAdmin &&
            (cantidadEnPedido > 0 ? (
              <div className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-input px-2 py-1">
                <button
                  type="button"
                  onClick={() => onRestar(idMenu)}
                  aria-label={`Quitar una unidad de ${menu.nombre}`}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-cream transition hover:bg-crimson/35 hover:text-red-200 cursor-pointer"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span
                  className="min-w-6 text-center text-sm font-semibold text-cream"
                  aria-live="polite"
                >
                  {cantidadEnPedido}
                </span>
                <button
                  type="button"
                  onClick={() => onAgregar(menu)}
                  disabled={!disponible}
                  aria-label={`Sumar una unidad de ${menu.nombre}`}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-cream transition hover:bg-crimson/35 hover:text-red-200 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={!disponible}
                onClick={() => onAgregar(menu)}
                className="btn-ember px-4 py-2 text-sm"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Agregar
              </button>
            ))}
        </div>
      </div>
    </article>
  );
};

export default TarjetaPlato;
