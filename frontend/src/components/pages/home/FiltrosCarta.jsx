import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { ETIQUETAS_MENU } from "../../../helpers/validaciones";

const OPCIONES_ORDEN = [
  { valor: "destacados", etiqueta: "Destacados" },
  { valor: "populares", etiqueta: "Más pedidos" },
  { valor: "precio-asc", etiqueta: "Menor precio" },
  { valor: "precio-desc", etiqueta: "Mayor precio" },
  { valor: "nombre", etiqueta: "Nombre (A-Z)" },
];

const FiltrosCarta = ({
  busqueda,
  onBusquedaChange,
  categorias,
  categoriaActiva,
  onCategoriaChange,
  etiquetaActiva,
  onEtiquetaChange,
  soloDisponibles,
  onSoloDisponiblesChange,
  orden,
  onOrdenChange,
  hayFiltrosActivos,
  onLimpiarFiltros,
  buscandoDebounce,
}) => {
  const listaCategorias = ["Todas", ...categorias];
  const listaEtiquetas = ["Todas", ...ETIQUETAS_MENU];

  return (
    <section
      aria-label="Filtros de la carta"
      className="bistro-card space-y-5 p-5 sm:p-6"
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <label htmlFor="buscar-carta" className="sr-only">
            Buscar platos en la carta
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            id="buscar-carta"
            type="search"
            value={busqueda}
            onChange={(e) => onBusquedaChange(e.target.value)}
            placeholder="Buscar por nombre, descripción o categoría..."
            className="bistro-input pl-10 pr-10"
          />
          {busqueda && (
            <button
              type="button"
              onClick={() => onBusquedaChange("")}
              aria-label="Limpiar búsqueda"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition hover:text-cream cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="md:col-span-3">
          <label htmlFor="orden-carta" className="sr-only">
            Ordenar carta
          </label>
          <div className="relative">
            <SlidersHorizontal
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold"
              aria-hidden="true"
            />
            <select
              id="orden-carta"
              value={orden}
              onChange={(e) => onOrdenChange(e.target.value)}
              className="bistro-input pl-10"
            >
              {OPCIONES_ORDEN.map((op) => (
                <option key={op.valor} value={op.valor}>
                  {op.etiqueta}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 md:col-span-3 md:justify-end">
          <label className="inline-flex items-center gap-2.5 rounded-lg border border-white/15 bg-input px-3.5 py-2.5 text-sm text-cream transition hover:border-crimson/70 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={soloDisponibles}
              onChange={(e) => onSoloDisponiblesChange(e.target.checked)}
              className="h-4 w-4 accent-ember cursor-pointer"
            />
            <span>Solo disponibles</span>
          </label>

          {hayFiltrosActivos && (
            <button
              type="button"
              onClick={onLimpiarFiltros}
              title="Limpiar todos los filtros"
              className="inline-flex items-center gap-1.5 rounded-lg border border-crimson/65 bg-crimson/15 px-3 py-2.5 text-xs font-semibold text-red-200 transition hover:border-ember-hover hover:bg-ember hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Limpiar
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3 border-t border-white/10 pt-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por categoría">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-muted">
            Categorías:
          </span>
          {listaCategorias.map((cat) => {
            const activa = categoriaActiva === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={activa}
                onClick={() => onCategoriaChange(cat)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  activa
                    ? "border-ember bg-ember text-white shadow-sm shadow-crimson/40 hover:bg-ember-hover"
                    : "border-white/15 bg-input text-muted hover:border-crimson hover:text-cream"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por etiqueta dietaria">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-muted">
            Etiquetas:
          </span>
          {listaEtiquetas.map((et) => {
            const activa = etiquetaActiva === et;
            return (
              <button
                key={et}
                type="button"
                aria-pressed={activa}
                onClick={() => onEtiquetaChange(et)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                  activa
                    ? "border-ember-hover bg-crimson/35 text-red-200"
                    : "border-white/10 bg-espresso/80 text-muted hover:border-crimson/70 hover:text-cream"
                }`}
              >
                {et}
              </button>
            );
          })}
          {buscandoDebounce && (
            <span className="ml-auto text-xs text-gold" aria-live="polite">
              Actualizando búsqueda...
            </span>
          )}
        </div>
      </div>
    </section>
  );
};

export default FiltrosCarta;
