import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CardMenu from "../components/CardMenu";
import { getCategorias, getMenu } from "../services/api";

function normalizarTexto(texto = "") {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function SkeletonCard() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm animate-pulse">
      <div className="aspect-[16/10] w-full bg-stone-200" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="h-5 w-24 rounded-md bg-stone-200" />
        <div className="h-6 w-3/4 rounded bg-stone-200" />
        <div className="space-y-2">
          <div className="h-4 w-full rounded bg-stone-100" />
          <div className="h-4 w-5/6 rounded bg-stone-100" />
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-4">
          <div className="h-6 w-20 rounded bg-stone-200" />
          <div className="h-4 w-16 rounded bg-stone-100" />
        </div>
      </div>
    </div>
  );
}

export default function InicioMenu() {
  const [categorias, setCategorias] = useState([]);
  const [platos, setPlatos] = useState([]);
  const [categoriaActiva, setCategoriaActiva] = useState("todas");
  const [busqueda, setBusqueda] = useState("");
  const [cargandoCategorias, setCargandoCategorias] = useState(true);
  const [cargandoPlatos, setCargandoPlatos] = useState(true);
  const [error, setError] = useState("");
  const ultimaPeticionRef = useRef(0);

  const cargarCategorias = useCallback(async () => {
    setCargandoCategorias(true);
    try {
      const data = await getCategorias({ activa: true });
      setCategorias(Array.isArray(data) ? data : []);
      return true;
    } catch (err) {
      setError(
        err.message ||
          "No se pudo conectar con el servidor para obtener la carta."
      );
      return false;
    } finally {
      setCargandoCategorias(false);
    }
  }, []);

  const cargarPlatos = useCallback(async (categoriaId) => {
    const peticionId = ++ultimaPeticionRef.current;
    setCargandoPlatos(true);
    setError("");
    try {
      const filtros =
        categoriaId && categoriaId !== "todas"
          ? { categoria: categoriaId }
          : {};
      const data = await getMenu(filtros);
      if (peticionId !== ultimaPeticionRef.current) return;
      setPlatos(Array.isArray(data) ? data : []);
    } catch (err) {
      if (peticionId !== ultimaPeticionRef.current) return;
      setPlatos([]);
      setError(
        err.message ||
          "No se pudo conectar con el servidor para obtener los platos."
      );
    } finally {
      if (peticionId === ultimaPeticionRef.current) {
        setCargandoPlatos(false);
      }
    }
  }, []);

  useEffect(() => {
    cargarCategorias();
  }, [cargarCategorias]);

  useEffect(() => {
    cargarPlatos(categoriaActiva);
  }, [categoriaActiva, cargarPlatos]);

  const handleReintentar = async () => {
    setError("");
    if (categorias.length === 0) {
      await cargarCategorias();
    }
    await cargarPlatos(categoriaActiva);
  };

  const platosFiltrados = useMemo(() => {
    const termino = normalizarTexto(busqueda.trim());
    if (!termino) return platos;

    return platos.filter((plato) => {
      const nombre = normalizarTexto(plato.nombre || "");
      const descripcion = normalizarTexto(plato.descripcion || "");
      return nombre.includes(termino) || descripcion.includes(termino);
    });
  }, [platos, busqueda]);

  const cargando = cargandoPlatos || (cargandoCategorias && platos.length === 0);
  const hayFiltrosActivos =
    categoriaActiva !== "todas" || busqueda.trim().length > 0;

  const limpiarFiltros = () => {
    setBusqueda("");
    setCategoriaActiva("todas");
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-stone-50">
      <header className="relative overflow-hidden bg-stone-900 text-amber-50">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.22),transparent_55%)]"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-amber-300">
              Carta Digital
            </p>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Nuestra Carta
            </h1>
            <p className="mt-3 text-base leading-relaxed text-stone-300">
              Cocina casera y parrilla a las brasas con ingredientes frescos de
              estación. Explorá nuestras categorías o buscá tu plato favorito.
            </p>
          </div>

          <div className="mt-8 max-w-xl">
            <label htmlFor="buscador-menu" className="sr-only">
              Buscar platos por nombre o descripción
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-stone-400"
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </span>
              <input
                id="buscador-menu"
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por nombre o descripción (ej. milanesa, provoleta, flan)..."
                className="w-full rounded-xl border border-stone-700 bg-stone-950/80 py-3.5 pl-11 pr-10 text-sm text-white placeholder-stone-400 shadow-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30"
              />
              {busqueda && (
                <button
                  type="button"
                  onClick={() => setBusqueda("")}
                  aria-label="Limpiar búsqueda"
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-stone-400 hover:text-amber-300"
                >
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <section aria-label="Filtro por categorías" className="mb-8">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={categoriaActiva === "todas"}
              onClick={() => setCategoriaActiva("todas")}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                categoriaActiva === "todas"
                  ? "bg-stone-900 text-amber-300 shadow-sm"
                  : "border border-stone-200 bg-white text-stone-700 hover:border-amber-300 hover:text-stone-900"
              }`}
            >
              Todas
            </button>

            {cargandoCategorias && categorias.length === 0 ? (
              <>
                <span className="h-9 w-24 animate-pulse rounded-full bg-stone-200" />
                <span className="h-9 w-32 animate-pulse rounded-full bg-stone-200" />
                <span className="h-9 w-28 animate-pulse rounded-full bg-stone-200" />
              </>
            ) : (
              categorias.map((categoria) => {
                const activa = categoriaActiva === categoria._id;
                return (
                  <button
                    key={categoria._id}
                    type="button"
                    aria-pressed={activa}
                    onClick={() => setCategoriaActiva(categoria._id)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                      activa
                        ? "bg-stone-900 text-amber-300 shadow-sm"
                        : "border border-stone-200 bg-white text-stone-700 hover:border-amber-300 hover:text-stone-900"
                    }`}
                  >
                    {categoria.nombre}
                  </button>
                );
              })
            )}
          </div>

          {!cargando && !error && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-stone-500">
              <p>
                {platosFiltrados.length === 1
                  ? "Mostrando 1 plato"
                  : `Mostrando ${platosFiltrados.length} platos`}
              </p>
              {hayFiltrosActivos && (
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="font-medium text-amber-700 hover:text-amber-800 hover:underline"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          )}
        </section>

        {cargando ? (
          <div
            role="status"
            aria-live="polite"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            <span className="sr-only">Cargando platos del menú...</span>
            {Array.from({ length: 6 }).map((_, idx) => (
              <SkeletonCard key={idx} />
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="mx-auto max-w-lg rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <svg
                className="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h2 className="mt-4 text-lg font-semibold text-stone-900">
              No pudimos cargar el menú
            </h2>
            <p className="mt-2 text-sm text-stone-600">{error}</p>
            <p className="mt-1 text-xs text-stone-400">
              Verificá que el backend esté activo y conectado a MongoDB.
            </p>
            <button
              type="button"
              onClick={handleReintentar}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-amber-300 transition hover:bg-stone-800"
            >
              Reintentar
            </button>
          </div>
        ) : platosFiltrados.length === 0 ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-stone-200 bg-white p-10 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <svg
                className="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </div>
            <h2 className="mt-4 text-lg font-semibold text-stone-900">
              {hayFiltrosActivos
                ? "No encontramos platos con esos filtros"
                : "Todavía no hay platos cargados"}
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              {hayFiltrosActivos
                ? "Probá con otro término de búsqueda o seleccioná otra categoría."
                : "Cargá categorías y platos iniciales para ver la carta disponible."}
            </p>
            {hayFiltrosActivos && (
              <button
                type="button"
                onClick={limpiarFiltros}
                className="mt-5 inline-flex items-center rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-amber-300 transition hover:bg-stone-800"
              >
                Ver toda la carta
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {platosFiltrados.map((plato) => (
              <CardMenu key={plato._id} plato={plato} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
