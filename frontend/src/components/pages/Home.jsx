import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  AlertTriangle,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react";
import { apiJson } from "../../helpers/apiClient";
import { FALLBACK_PLATO, SWAL_BISTRO, formatoMoneda } from "../../helpers/formato";
import { useAuth } from "../../context/AuthContext";
import { usePedido } from "../../context/PedidoContext";
import IconoBrujulaGastronomica from "../common/IconoBrujulaGastronomica";
import FiltrosCarta from "./home/FiltrosCarta";
import PaginacionCarta from "./home/PaginacionCarta";

const LIMITE_POR_PAGINA = 6;
const DEBOUNCE_MS = 350;
const CATEGORIAS_INICIALES = [
  "Entradas",
  "Parrilla",
  "Pastas",
  "Ensaladas",
  "Postres",
  "Bebidas",
];

const normalizarTexto = (texto = "") =>
  texto
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const aplicarFiltrosLocales = (
  lista,
  { termino, categoria, etiqueta, soloDisponibles, orden },
) => {
  const terminoNorm = normalizarTexto(termino.trim());
  const filtrados = lista.filter((menu) => {
    if (categoria !== "Todas" && menu.categoria !== categoria) return false;
    if (etiqueta !== "Todas" && !(menu.etiquetas || []).includes(etiqueta)) return false;
    if (soloDisponibles && menu.estado !== "disponible") return false;
    if (terminoNorm) {
      const coincide =
        normalizarTexto(menu.nombre).includes(terminoNorm) ||
        normalizarTexto(menu.detalle).includes(terminoNorm) ||
        normalizarTexto(menu.categoria).includes(terminoNorm);
      if (!coincide) return false;
    }
    return true;
  });

  const ordenados = [...filtrados];
  switch (orden) {
    case "precio-asc":
      ordenados.sort((a, b) => (a.precio || 0) - (b.precio || 0));
      break;
    case "precio-desc":
      ordenados.sort((a, b) => (b.precio || 0) - (a.precio || 0));
      break;
    case "nombre":
      ordenados.sort((a, b) => (a.nombre || "").localeCompare(b.nombre || "", "es"));
      break;
    case "populares":
      ordenados.sort((a, b) => (b.vecesPedido || 0) - (a.vecesPedido || 0));
      break;
    default:
      ordenados.sort((a, b) => {
        const dispA = a.estado === "disponible" ? 0 : 1;
        const dispB = b.estado === "disponible" ? 0 : 1;
        if (dispA !== dispB) return dispA - dispB;
        return (b.vecesPedido || 0) - (a.vecesPedido || 0);
      });
      break;
  }
  return ordenados;
};

const Home = () => {
  const { esAdmin } = useAuth();
  const { seleccion, mesa, totalUnidades, costoTotal, agregarMenu, restarMenu } = usePedido();

  const [categorias, setCategorias] = useState(CATEGORIAS_INICIALES);
  const [busqueda, setBusqueda] = useState("");
  const [terminoDebounced, setTerminoDebounced] = useState("");
  const [categoria, setCategoria] = useState("Todas");
  const [etiqueta, setEtiqueta] = useState("Todas");
  const [soloDisponibles, setSoloDisponibles] = useState(false);
  const [orden, setOrden] = useState("destacados");
  const [pagina, setPagina] = useState(1);

  const [menus, setMenus] = useState([]);
  const [totalRegistros, setTotalRegistros] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [recargaId, setRecargaId] = useState(0);

  const seccionCartaRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setTerminoDebounced(busqueda.trim());
      setPagina(1);
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [busqueda]);

  useEffect(() => {
    let activo = true;
    const cargarCategorias = async () => {
      try {
        const res = await apiJson("/categorias");
        if (!res.ok) return;
        const data = await res.json();
        const lista = Array.isArray(data) ? data : data.categorias || [];
        const nombres = lista
          .filter((cat) => (typeof cat === "string" ? true : cat.estado !== "inactiva"))
          .map((cat) => (typeof cat === "string" ? cat : cat.nombre))
          .filter(Boolean);
        if (activo && nombres.length > 0) {
          setCategorias(nombres);
        }
      } catch {
        // Conserva las categorías iniciales ante fallo de red
      }
    };
    cargarCategorias();
    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    let activo = true;

    const cargarMenus = async () => {
      setCargando(true);
      setError("");

      const params = new URLSearchParams();
      params.set("pagina", String(pagina));
      params.set("limite", String(LIMITE_POR_PAGINA));
      params.set("orden", orden);
      if (terminoDebounced) params.set("termino", terminoDebounced);
      if (categoria !== "Todas") params.set("categoria", categoria);
      if (etiqueta !== "Todas") params.set("etiqueta", etiqueta);
      if (soloDisponibles) params.set("soloDisponibles", "true");

      try {
        const res = await apiJson(`/menus?${params.toString()}`);
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.mensaje || "No se pudo cargar la carta del restaurante.");
        }
        const data = await res.json();
        if (!activo) return;

        if (Array.isArray(data)) {
          const filtrados = aplicarFiltrosLocales(data, {
            termino: terminoDebounced,
            categoria,
            etiqueta,
            soloDisponibles,
            orden,
          });
          const total = filtrados.length;
          const paginas = Math.max(1, Math.ceil(total / LIMITE_POR_PAGINA));
          const paginaSegura = Math.min(pagina, paginas);
          const inicio = (paginaSegura - 1) * LIMITE_POR_PAGINA;
          setMenus(filtrados.slice(inicio, inicio + LIMITE_POR_PAGINA));
          setTotalRegistros(total);
          setTotalPaginas(paginas);
        } else {
          const items = data.menus || data.items || data.docs || [];
          const total = Number(data.total ?? data.totalDocs ?? items.length);
          const paginas = Math.max(
            1,
            Number(data.totalPaginas ?? data.totalPages ?? Math.ceil(total / LIMITE_POR_PAGINA)),
          );
          setMenus(items);
          setTotalRegistros(total);
          setTotalPaginas(paginas);
        }
      } catch (err) {
        if (activo) {
          setMenus([]);
          setTotalRegistros(0);
          setTotalPaginas(1);
          setError(err.message || "Error de conexión al consultar la carta.");
        }
      } finally {
        if (activo) setCargando(false);
      }
    };

    cargarMenus();
    return () => {
      activo = false;
    };
  }, [pagina, orden, terminoDebounced, categoria, etiqueta, soloDisponibles, recargaId]);

  const cantidadesPorId = useMemo(
    () => new Map(seleccion.map((item) => [item._id, item.cantidad])),
    [seleccion],
  );

  const hayFiltrosActivos =
    Boolean(busqueda.trim()) ||
    categoria !== "Todas" ||
    etiqueta !== "Todas" ||
    soloDisponibles ||
    orden !== "destacados";

  const buscandoDebounce = busqueda.trim() !== terminoDebounced;

  const limpiarFiltros = useCallback(() => {
    setBusqueda("");
    setTerminoDebounced("");
    setCategoria("Todas");
    setEtiqueta("Todas");
    setSoloDisponibles(false);
    setOrden("destacados");
    setPagina(1);
  }, []);

  const manejarCambioCategoria = (nueva) => {
    setCategoria(nueva);
    setPagina(1);
  };

  const manejarCambioEtiqueta = (nueva) => {
    setEtiqueta(nueva);
    setPagina(1);
  };

  const manejarCambioDisponibles = (valor) => {
    setSoloDisponibles(valor);
    setPagina(1);
  };

  const manejarCambioOrden = (nuevoOrden) => {
    setOrden(nuevoOrden);
    setPagina(1);
  };

  const manejarCambioPagina = (nuevaPagina) => {
    if (nuevaPagina < 1 || nuevaPagina > totalPaginas) return;
    setPagina(nuevaPagina);
    seccionCartaRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const manejarAgregar = (menu) => {
    const resultado = agregarMenu(menu);
    if (!resultado.ok) {
      Swal.fire({
        icon: "info",
        title: "No se pudo agregar",
        text: resultado.mensaje,
        ...SWAL_BISTRO,
      });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12 space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            <IconoBrujulaGastronomica className="h-5 w-5 shrink-0 text-ember-hover" />
            Para compartir y disfrutar
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-cream sm:text-4xl">
            Nuestra Carta
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Explorá nuestros platos a la leña, pastas caseras, ensaladas y postres. Filtrá por
            categoría, etiquetas dietarias o disponibilidad y armá tu pedido al instante.
          </p>
        </div>

        {!esAdmin && totalUnidades > 0 && (
          <Link
            to="/pedidos"
            className="btn-ember shrink-0 self-start sm:self-end"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>
              Ver pedido ({totalUnidades}) · {formatoMoneda(costoTotal)}
              {mesa ? ` · Mesa ${mesa}` : ""}
            </span>
          </Link>
        )}
      </header>

      <FiltrosCarta
        busqueda={busqueda}
        onBusquedaChange={setBusqueda}
        categorias={categorias}
        categoriaActiva={categoria}
        onCategoriaChange={manejarCambioCategoria}
        etiquetaActiva={etiqueta}
        onEtiquetaChange={manejarCambioEtiqueta}
        soloDisponibles={soloDisponibles}
        onSoloDisponiblesChange={manejarCambioDisponibles}
        orden={orden}
        onOrdenChange={manejarCambioOrden}
        hayFiltrosActivos={hayFiltrosActivos}
        onLimpiarFiltros={limpiarFiltros}
        buscandoDebounce={buscandoDebounce}
      />

      <section ref={seccionCartaRef} aria-label="Listado de platos">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <p>
            {cargando
              ? "Consultando carta..."
              : `${totalRegistros} ${totalRegistros === 1 ? "plato encontrado" : "platos encontrados"}`}
          </p>
          {totalPaginas > 1 && !cargando && (
            <p>
              Página <span className="font-semibold text-cream">{pagina}</span> de{" "}
              <span className="font-semibold text-cream">{totalPaginas}</span>
            </p>
          )}
        </div>

        {cargando ? (
          <div
            role="status"
            aria-label="Cargando platos de la carta"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: LIMITE_POR_PAGINA }).map((_, idx) => (
              <div
                key={idx}
                className="bistro-card animate-pulse overflow-hidden p-0"
              >
                <div className="h-48 bg-input" />
                <div className="space-y-3 p-5">
                  <div className="h-3 w-20 rounded bg-input" />
                  <div className="h-5 w-3/4 rounded bg-input" />
                  <div className="h-10 rounded bg-input" />
                  <div className="flex items-center justify-between pt-2">
                    <div className="h-6 w-24 rounded bg-input" />
                    <div className="h-9 w-24 rounded-lg bg-input" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bistro-card flex flex-col items-center gap-4 py-12 text-center">
            <AlertTriangle className="h-10 w-10 text-ember" aria-hidden="true" />
            <div>
              <h2 className="font-display text-xl font-semibold text-cream">
                No pudimos cargar la carta
              </h2>
              <p className="mt-1 text-sm text-muted">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => setRecargaId((prev) => prev + 1)}
              className="btn-outline-warm"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Reintentar
            </button>
          </div>
        ) : menus.length === 0 ? (
          <div className="bistro-card flex flex-col items-center gap-4 py-14 text-center">
            <UtensilsCrossed className="h-10 w-10 text-gold/70" aria-hidden="true" />
            <div>
              <h2 className="font-display text-xl font-semibold text-cream">
                No encontramos platos con esos filtros
              </h2>
              <p className="mt-1 text-sm text-muted">
                Probá cambiando el término de búsqueda, la categoría o las etiquetas seleccionadas.
              </p>
            </div>
            {hayFiltrosActivos && (
              <button
                type="button"
                onClick={limpiarFiltros}
                className="btn-outline-warm"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {menus.map((menu) => {
                const idMenu = menu._id ?? menu.id;
                const disponible = menu.estado === "disponible";
                const cantidadEnPedido = cantidadesPorId.get(idMenu) || 0;

                return (
                  <article
                    key={idMenu}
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
                        <h2 className="font-display text-xl font-bold text-cream">
                          {menu.nombre}
                        </h2>
                        <p className="mt-1.5 line-clamp-3 text-sm text-muted">
                          {menu.detalle}
                        </p>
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

                        {!esAdmin && (
                          cantidadEnPedido > 0 ? (
                            <div className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-input px-2 py-1">
                              <button
                                type="button"
                                onClick={() => restarMenu(idMenu)}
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
                                onClick={() => manejarAgregar(menu)}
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
                              onClick={() => manejarAgregar(menu)}
                              className="btn-ember px-4 py-2 text-sm"
                            >
                              <Plus className="h-4 w-4" aria-hidden="true" />
                              Agregar
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <PaginacionCarta
              pagina={pagina}
              totalPaginas={totalPaginas}
              totalRegistros={totalRegistros}
              limite={LIMITE_POR_PAGINA}
              onCambiarPagina={manejarCambioPagina}
            />
          </>
        )}
      </section>
    </div>
  );
};

export default Home;
