import { ChevronLeft, ChevronRight } from "lucide-react";

const generarPaginas = (paginaActual, totalPaginas) => {
  if (totalPaginas <= 5) {
    return Array.from({ length: totalPaginas }, (_, idx) => idx + 1);
  }
  const paginas = new Set([1, totalPaginas, paginaActual - 1, paginaActual, paginaActual + 1]);
  return [...paginas]
    .filter((num) => num >= 1 && num <= totalPaginas)
    .sort((a, b) => a - b);
};

const PaginacionCarta = ({ pagina, totalPaginas, totalRegistros, limite, onCambiarPagina }) => {
  if (totalPaginas <= 1) return null;

  const inicio = (pagina - 1) * limite + 1;
  const fin = Math.min(pagina * limite, totalRegistros);
  const paginasVisibles = generarPaginas(pagina, totalPaginas);

  return (
    <nav
      aria-label="Paginación de la carta"
      className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row"
    >
      <p className="text-xs text-muted">
        Mostrando <span className="font-semibold text-cream">{inicio}–{fin}</span> de{" "}
        <span className="font-semibold text-cream">{totalRegistros}</span> platos
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onCambiarPagina(pagina - 1)}
          disabled={pagina <= 1}
          aria-label="Página anterior"
          className="inline-flex items-center gap-1 rounded-lg border border-crimson/40 bg-card px-3 py-2 text-xs font-semibold text-cream transition hover:border-ember-hover hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Anterior
        </button>

        {paginasVisibles.map((num, idx) => {
          const anterior = paginasVisibles[idx - 1];
          const mostrarPuntos = anterior && num - anterior > 1;
          const activa = num === pagina;

          return (
            <span key={num} className="inline-flex items-center gap-1.5">
              {mostrarPuntos && <span className="px-1 text-xs text-muted">…</span>}
              <button
                type="button"
                onClick={() => onCambiarPagina(num)}
                aria-current={activa ? "page" : undefined}
                className={`h-9 min-w-9 rounded-lg border px-3 text-xs font-semibold transition cursor-pointer ${
                  activa
                    ? "border-ember bg-ember text-white shadow-sm shadow-crimson/40 hover:bg-ember-hover"
                    : "border-white/15 bg-card text-muted hover:border-crimson hover:text-cream"
                }`}
              >
                {num}
              </button>
            </span>
          );
        })}

        <button
          type="button"
          onClick={() => onCambiarPagina(pagina + 1)}
          disabled={pagina >= totalPaginas}
          aria-label="Página siguiente"
          className="inline-flex items-center gap-1 rounded-lg border border-crimson/40 bg-card px-3 py-2 text-xs font-semibold text-cream transition hover:border-ember-hover hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          Siguiente
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
};

export default PaginacionCarta;
