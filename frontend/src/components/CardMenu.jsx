import { useState } from "react";

const formateadorPrecio = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0
});

function formatearPrecio(valor) {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return "$ 0";
  return formateadorPrecio.format(numero);
}

export default function CardMenu({ plato }) {
  const [imagenConError, setImagenConError] = useState(false);

  const nombreCategoria =
    typeof plato.categoria === "object" && plato.categoria !== null
      ? plato.categoria.nombre
      : plato.categoria || "Sin categoría";

  const mostrarImagen = Boolean(plato.imagen?.trim()) && !imagenConError;
  const noDisponible = plato.disponible === false;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-200 ${
        noDisponible
          ? "border-stone-200/80 opacity-80"
          : "border-stone-200 hover:border-amber-300/80 hover:shadow-md"
      }`}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-stone-100 via-amber-50/60 to-stone-200/70">
        {mostrarImagen ? (
          <img
            src={plato.imagen}
            alt={plato.nombre}
            loading="lazy"
            onError={() => setImagenConError(true)}
            className={`h-full w-full object-cover transition-transform duration-300 ${
              noDisponible ? "grayscale-[45%]" : "group-hover:scale-105"
            }`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center text-stone-400">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/80 text-amber-600/80 shadow-sm ring-1 ring-stone-200/80">
              <svg
                className="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
                <path d="M7 2v20" />
                <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
              </svg>
            </div>
            <span className="text-xs font-medium tracking-wide text-stone-500">
              {nombreCategoria}
            </span>
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {plato.destacado && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-semibold text-stone-950 shadow-sm">
              <svg
                className="h-3 w-3"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              Destacado
            </span>
          )}

          {noDisponible && (
            <span className="inline-flex items-center rounded-full bg-stone-900/85 px-2.5 py-1 text-xs font-semibold text-stone-100 backdrop-blur-sm">
              No disponible
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-200/80">
            {nombreCategoria}
          </span>
        </div>

        <h3 className="text-lg font-semibold leading-snug text-stone-900">
          {plato.nombre}
        </h3>

        <p className="mt-1.5 mb-4 text-sm leading-relaxed text-stone-600">
          {plato.descripcion?.trim()
            ? plato.descripcion
            : "Preparación artesanal elaborada en el momento."}
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-stone-100 pt-4">
          <span
            className={`text-xl font-bold tracking-tight ${
              noDisponible ? "text-stone-400 line-through" : "text-amber-700"
            }`}
          >
            {formatearPrecio(plato.precio)}
          </span>

          <span
            className={`text-xs font-medium ${
              noDisponible ? "text-rose-600" : "text-emerald-700"
            }`}
          >
            {noDisponible ? "Sin stock por hoy" : "Disponible"}
          </span>
        </div>
      </div>
    </article>
  );
}
