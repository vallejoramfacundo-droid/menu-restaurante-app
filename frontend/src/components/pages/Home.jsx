import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  RotateCcw,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { apiJson } from "../../helpers/apiClient";
import { CARTA_FALLBACK } from "../../helpers/cartaFallback";
import { SWAL_BISTRO, formatoMoneda } from "../../helpers/formato";
import { useAuth } from "../../context/AuthContext";
import { usePedido } from "../../context/PedidoContext";
import IconoBrujulaGastronomica from "../common/IconoBrujulaGastronomica";
import FiltrosCarta from "./home/FiltrosCarta";
import PaginacionCarta from "./home/PaginacionCarta";
import TarjetaPlato from "./home/TarjetaPlato";

const LIMITE_POR_PAGINA = 6;
const DEBOUNCE_MS = 350;
const TIMEOUT_API_MS = 4500;
const REINTENTO_FONDO_MS = 8000;
const TIMEOUT_REINTENTO_MS = 25000;
const MAX_REINTENTOS_FONDO = 6;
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

const paginarLocalmente = (lista, filtros, paginaActual) => {
  const filtrados = aplicarFiltrosLocales(lista, filtros);
  const total = filtrados.length;
  const paginas = Math.max(1, Math.ceil(total / LIMITE_POR_PAGINA));
  const paginaSegura = Math.min(paginaActual, paginas);
  const inicio = (paginaSegura - 1) * LIMITE_POR_PAGINA;
  return {
    items: filtrados.slice(inicio, inicio + LIMITE_POR_PAGINA),
    total,
    paginas,
  };
};

const construirParamsMenus = ({ pagina, orden, termino, categoria, etiqueta, soloDisponibles }) => {
  const params = new URLSearchParams();
  params.set("pagina", String(pagina));
  params.set("limite", String(LIMITE_POR_PAGINA));
  params.set("orden", orden);
  if (termino) params.set("termino", termino);
  if (categoria !== "Todas") params.set("categoria", categoria);
  if (etiqueta !== "Todas") params.set("etiqueta", etiqueta);
  if (soloDisponibles) params.set("soloDisponibles", "true");
  return params;
};

const extraerRespuestaMenus = (data, filtros, paginaActual) => {
  if (Array.isArray(data)) {
    return paginarLocalmente(data, filtros, paginaActual);
  }
  const items = data.menus || data.items || data.docs || [];
  const total = Number(data.total ?? data.totalDocs ?? items.length);
  const paginas = Math.max(
    1,
    Number(data.totalPaginas ?? data.totalPages ?? Math.ceil(total / LIMITE_POR_PAGINA)),
  );
  return { items, total, paginas };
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
  const [sugerencias, setSugerencias] = useState(CARTA_FALLBACK);
  const [totalRegistros, setTotalRegistros] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [usandoFallback, setUsandoFallback] = useState(false);

  const seccionCartaRef = useRef(null);
  const sugerenciasLiveCargadasRef = useRef(false);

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
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_API_MS);

    const filtrosActuales = {
      termino: terminoDebounced,
      categoria,
      etiqueta,
      soloDisponibles,
      orden,
    };
    const hayFiltrosBusqueda =
      Boolean(terminoDebounced) ||
      categoria !== "Todas" ||
      etiqueta !== "Todas" ||
      soloDisponibles;

    const aplicarFallbackLocal = () => {
      const { items, total, paginas } = paginarLocalmente(
        CARTA_FALLBACK,
        filtrosActuales,
        pagina,
      );
      setMenus(items);
      setTotalRegistros(total);
      setTotalPaginas(paginas);
      setUsandoFallback(true);
    };

    const cargarMenus = async () => {
      setCargando(true);
      const params = construirParamsMenus({ pagina, ...filtrosActuales });

      try {
        const res = await apiJson(`/menus?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Respuesta no satisfactoria");
        const data = await res.json();
        if (!activo) return;

        const { items, total, paginas } = extraerRespuestaMenus(data, filtrosActuales, pagina);
        if (items.length === 0 && !hayFiltrosBusqueda) {
          aplicarFallbackLocal();
          return;
        }

        setMenus(items);
        setTotalRegistros(total);
        setTotalPaginas(paginas);
        setUsandoFallback(false);
      } catch {
        if (activo) aplicarFallbackLocal();
      } finally {
        clearTimeout(timeoutId);
        if (activo) setCargando(false);
      }
    };

    cargarMenus();
    return () => {
      activo = false;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [pagina, orden, terminoDebounced, categoria, etiqueta, soloDisponibles]);

  useEffect(() => {
    if (!usandoFallback) return;
    let activo = true;
    let intentos = 0;
    let timerId = null;
    let controller = null;

    const filtrosActuales = {
      termino: terminoDebounced,
      categoria,
      etiqueta,
      soloDisponibles,
      orden,
    };
    const hayFiltrosBusqueda =
      Boolean(terminoDebounced) ||
      categoria !== "Todas" ||
      etiqueta !== "Todas" ||
      soloDisponibles;

    const reintentarEnSegundoPlano = async () => {
      if (!activo || intentos >= MAX_REINTENTOS_FONDO) return;
      intentos += 1;
      controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_REINTENTO_MS);

      try {
        const params = construirParamsMenus({ pagina, ...filtrosActuales });
        const res = await apiJson(`/menus?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Servidor aún iniciando");
        const data = await res.json();
        if (!activo) return;

        const { items, total, paginas } = extraerRespuestaMenus(data, filtrosActuales, pagina);
        if (items.length === 0 && !hayFiltrosBusqueda) {
          throw new Error("Carta vacía temporalmente");
        }

        setMenus(items);
        setTotalRegistros(total);
        setTotalPaginas(paginas);
        setUsandoFallback(false);
      } catch {
        if (activo && intentos < MAX_REINTENTOS_FONDO) {
          timerId = setTimeout(reintentarEnSegundoPlano, REINTENTO_FONDO_MS);
        }
      } finally {
        clearTimeout(timeoutId);
      }
    };

    timerId = setTimeout(reintentarEnSegundoPlano, REINTENTO_FONDO_MS);
    return () => {
      activo = false;
      clearTimeout(timerId);
      controller?.abort();
    };
  }, [usandoFallback, pagina, orden, terminoDebounced, categoria, etiqueta, soloDisponibles]);

  useEffect(() => {
    if (cargando || menus.length > 0 || sugerenciasLiveCargadasRef.current) return;
    let activo = true;

    const cargarSugerencias = async () => {
      try {
        const res = await apiJson("/menus?soloDisponibles=true&orden=destacados&limite=18");
        if (!res.ok) return;
        const data = await res.json();
        if (!activo) return;
        const lista = Array.isArray(data)
          ? data.filter((m) => m.estado === "disponible")
          : data.menus || data.items || data.docs || [];
        if (lista.length > 0) {
          sugerenciasLiveCargadasRef.current = true;
          setSugerencias(lista);
        }
      } catch {
        // Conserva silenciosamente las sugerencias locales de CARTA_FALLBACK
      }
    };

    cargarSugerencias();
    return () => {
      activo = false;
    };
  }, [cargando, menus.length]);

  const sugerenciasVisibles = useMemo(() => {
    if (sugerencias.length === 0) return [];
    const ordenadas = [...sugerencias].sort((a, b) => {
      const catA = categoria !== "Todas" && a.categoria === categoria ? 0 : 1;
      const catB = categoria !== "Todas" && b.categoria === categoria ? 0 : 1;
      if (catA !== catB) return catA - catB;
      const chefA = (a.etiquetas || []).includes("Recomendado del Chef") ? 0 : 1;
      const chefB = (b.etiquetas || []).includes("Recomendado del Chef") ? 0 : 1;
      if (chefA !== chefB) return chefA - chefB;
      return (b.vecesPedido || 0) - (a.vecesPedido || 0);
    });
    return ordenadas.slice(0, LIMITE_POR_PAGINA);
  }, [sugerencias, categoria]);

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
              : menus.length === 0
                ? `Mostrando ${sugerenciasVisibles.length} platos recomendados de nuestra carta`
                : `${totalRegistros} ${totalRegistros === 1 ? "plato encontrado" : "platos encontrados"}`}
          </p>
          {totalPaginas > 1 && !cargando && menus.length > 0 && (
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
        ) : menus.length === 0 ? (
          <div className="space-y-6">
            <div className="bistro-card flex flex-col items-start justify-between gap-4 border-crimson/60 bg-crimson/15 p-5 sm:flex-row sm:items-center sm:p-6">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-crimson/60 bg-espresso/80 text-ember-hover">
                  <UtensilsCrossed className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold text-cream sm:text-xl">
                    No encontramos coincidencias exactas con esos filtros
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    Probá limpiar o ajustar tu búsqueda. Mientras tanto, abajo te mostramos platos
                    disponibles y recomendados de nuestra carta.
                  </p>
                </div>
              </div>
              {hayFiltrosActivos && (
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="btn-ember shrink-0 px-4 py-2 text-sm cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Limpiar filtros
                </button>
              )}
            </div>

            {sugerenciasVisibles.length > 0 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="inline-flex items-center gap-2 font-display text-xl font-bold text-cream">
                    <Sparkles className="h-5 w-5 text-ember-hover" aria-hidden="true" />
                    Platos disponibles y recomendados
                  </h3>
                  <span className="rounded-full border border-crimson/60 bg-crimson/20 px-3 py-1 text-xs font-medium text-red-200">
                    Sugerencias de la carta
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {sugerenciasVisibles.map((menu) => {
                    const idMenu = menu._id ?? menu.id;
                    return (
                      <TarjetaPlato
                        key={idMenu}
                        menu={menu}
                        cantidadEnPedido={cantidadesPorId.get(idMenu) || 0}
                        esAdmin={esAdmin}
                        onAgregar={manejarAgregar}
                        onRestar={restarMenu}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {menus.map((menu) => {
                const idMenu = menu._id ?? menu.id;
                return (
                  <TarjetaPlato
                    key={idMenu}
                    menu={menu}
                    cantidadEnPedido={cantidadesPorId.get(idMenu) || 0}
                    esAdmin={esAdmin}
                    onAgregar={manejarAgregar}
                    onRestar={restarMenu}
                  />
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
