import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  CalendarCheck,
  RotateCcw,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react";
import { apiJson } from "../../helpers/apiClient";
import { CARTA_FALLBACK } from "../../helpers/cartaFallback";
import { crearPedidoAPI } from "../../helpers/pedidosApi";
import { SWAL_BISTRO, formatoMoneda } from "../../helpers/formato";
import { useAuth } from "../../context/AuthContext";
import { usePedido } from "../../context/PedidoContext";
import Titulo3D from "../common/Titulo3D";
import FondoVideoFuego from "../common/FondoVideoFuego";
import FiltrosCarta from "./home/FiltrosCarta";
import TarjetaPlato from "./home/TarjetaPlato";

const LIMITE_CONSULTA = 100;
const DEBOUNCE_MS = 300;
const TIMEOUT_API_MS = 4500;
const REINTENTO_FONDO_MS = 8000;
const TIMEOUT_REINTENTO_MS = 25000;
const MAX_REINTENTOS_FONDO = 6;
const REGEX_OBJECT_ID = /^[a-f\d]{24}$/i;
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

const filtrarYOrdenar = (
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

const construirParamsMenus = ({ orden, termino, categoria, etiqueta, soloDisponibles }) => {
  const params = new URLSearchParams();
  params.set("pagina", "1");
  params.set("limite", String(LIMITE_CONSULTA));
  params.set("orden", orden);
  if (termino) params.set("termino", termino);
  if (categoria !== "Todas") params.set("categoria", categoria);
  if (etiqueta !== "Todas") params.set("etiqueta", etiqueta);
  if (soloDisponibles) params.set("soloDisponibles", "true");
  return params;
};

const Home = () => {
  const { usuarioLogueado } = useAuth();
  const { mesa, totalUnidades, costoTotal, agregarMenu } = usePedido();
  const navigate = useNavigate();

  const [categorias, setCategorias] = useState(CATEGORIAS_INICIALES);
  const [busqueda, setBusqueda] = useState("");
  const [terminoDebounced, setTerminoDebounced] = useState("");
  const [categoria, setCategoria] = useState("Todas");
  const [etiqueta, setEtiqueta] = useState("Todas");
  const [soloDisponibles, setSoloDisponibles] = useState(false);
  const [orden, setOrden] = useState("destacados");

  const [menus, setMenus] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [usandoFallback, setUsandoFallback] = useState(false);
  const [pidiendoId, setPidiendoId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setTerminoDebounced(busqueda.trim());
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
      const filtrados = filtrarYOrdenar(CARTA_FALLBACK, filtrosActuales);
      setMenus(filtrados);
      setUsandoFallback(true);
    };

    const cargarMenus = async () => {
      setCargando(true);
      const params = construirParamsMenus(filtrosActuales);

      try {
        const res = await apiJson(`/menus?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Respuesta no satisfactoria");
        const data = await res.json();
        if (!activo) return;

        const listaBruta = Array.isArray(data) ? data : data.menus || data.items || data.docs || [];
        const filtrados = filtrarYOrdenar(listaBruta, filtrosActuales);

        if (filtrados.length === 0 && !hayFiltrosBusqueda) {
          aplicarFallbackLocal();
          return;
        }

        setMenus(filtrados);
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
  }, [orden, terminoDebounced, categoria, etiqueta, soloDisponibles]);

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
        const params = construirParamsMenus(filtrosActuales);
        const res = await apiJson(`/menus?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Servidor iniciando");
        const data = await res.json();
        if (!activo) return;

        const listaBruta = Array.isArray(data) ? data : data.menus || data.items || data.docs || [];
        const filtrados = filtrarYOrdenar(listaBruta, filtrosActuales);
        if (filtrados.length === 0 && !hayFiltrosBusqueda) {
          throw new Error("Carta vacía temporalmente");
        }

        setMenus(filtrados);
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
  }, [usandoFallback, orden, terminoDebounced, categoria, etiqueta, soloDisponibles]);

  const seccionesPorCategoria = useMemo(() => {
    const mapa = new Map();
    categorias.forEach((cat) => mapa.set(cat, []));
    menus.forEach((menu) => {
      const cat = menu.categoria || "Otros";
      if (!mapa.has(cat)) mapa.set(cat, []);
      mapa.get(cat).push(menu);
    });
    return [...mapa.entries()].filter(([, lista]) => lista.length > 0);
  }, [menus, categorias]);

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
  }, []);

  const manejarPedir = useCallback(
    async (menu) => {
      const idMenu = menu._id ?? menu.id;
      const esMongoId = typeof idMenu === "string" && REGEX_OBJECT_ID.test(idMenu);

      // Si el usuario tiene sesión real y el plato viene de MongoDB Atlas, crea el pedido vía POST /api/pedidos y pasa al checkout de Mi pedido
      if (usuarioLogueado && !usuarioLogueado.esDemo && esMongoId) {
        setPidiendoId(idMenu);
        try {
          const res = await crearPedidoAPI({
            menus: [{ menu: idMenu, cantidad: 1 }],
            mesa: mesa ? Number(mesa) : null,
            notas: "",
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(data.mensaje || "No se pudo registrar el pedido.");
          }
          navigate("/pedidos", {
            state: { pedidoRecienCreado: data.pedido },
          });
          return;
        } catch (err) {
          // Si falla la red, agrega a Mi pedido para completar desde ahí sin perder el plato
          agregarMenu(menu);
          Swal.fire({
            icon: "info",
            title: "Agregado a Mi pedido",
            text:
              err.message ||
              "Guardamos tu plato en Mi pedido para confirmarlo y pagarlo desde ahí.",
            confirmButtonText: "Ir a Mi pedido",
            ...SWAL_BISTRO,
          }).then((r) => {
            if (r.isConfirmed) navigate("/pedidos");
          });
          return;
        } finally {
          setPidiendoId(null);
        }
      }

      // Si aún no inició sesión o está usando catálogo local, guarda en Mi pedido y lleva al checkout
      const resultado = agregarMenu(menu);
      if (!resultado.ok) {
        Swal.fire({
          icon: "info",
          title: "No se pudo agregar",
          text: resultado.mensaje,
          ...SWAL_BISTRO,
        });
        return;
      }
      navigate("/pedidos");
    },
    [usuarioLogueado, mesa, agregarMenu, navigate],
  );

  return (
    <div className="relative min-h-screen">
      <FondoVideoFuego />

      <div className="relative z-10 mx-auto max-w-6xl space-y-8 px-4 py-8 sm:py-10">
        <header className="flex flex-col gap-5 border-b border-crimson/35 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2.5">
            <Titulo3D tamano="lg" />
            <p className="max-w-2xl text-sm text-muted">
              Carta organizada estrictamente por sección y etiqueta. Elegí tu plato y presioná{" "}
              <strong className="text-cream">Pedir</strong> para registrarlo y pagarlo desde{" "}
              <strong className="text-cream">Mi pedido</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-end">
            {totalUnidades > 0 && (
              <Link to="/pedidos" className="btn-ember text-sm">
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>
                  Mi pedido ({totalUnidades}) · {formatoMoneda(costoTotal)}
                </span>
              </Link>
            )}
            <Link to="/reservas" className="btn-outline-warm shrink-0 text-sm">
              <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              Reservas de mesas
            </Link>
          </div>
        </header>

        <FiltrosCarta
          busqueda={busqueda}
          onBusquedaChange={setBusqueda}
          categorias={categorias}
          categoriaActiva={categoria}
          onCategoriaChange={setCategoria}
          etiquetaActiva={etiqueta}
          onEtiquetaChange={setEtiqueta}
          soloDisponibles={soloDisponibles}
          onSoloDisponiblesChange={setSoloDisponibles}
          orden={orden}
          onOrdenChange={setOrden}
          hayFiltrosActivos={hayFiltrosActivos}
          onLimpiarFiltros={limpiarFiltros}
          buscandoDebounce={buscandoDebounce}
        />

        <section aria-label="Carta organizada por sección">
          {cargando ? (
            <div
              role="status"
              aria-label="Cargando carta"
              className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="bistro-card animate-pulse overflow-hidden p-0">
                  <div className="h-48 bg-input" />
                  <div className="space-y-3 p-5">
                    <div className="h-5 w-3/4 rounded bg-input" />
                    <div className="h-10 rounded bg-input" />
                  </div>
                </div>
              ))}
            </div>
          ) : menus.length === 0 ? (
            <div className="bistro-card flex flex-col items-start justify-between gap-4 border-crimson/60 bg-crimson/15 p-6 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-crimson/60 bg-espresso/80 text-ember-hover">
                  <UtensilsCrossed className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold text-cream sm:text-xl">
                    No hay platos en esta combinación exacta
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    No mezclamos platos de otras categorías para mantener la carta ordenada. Probá
                    limpiar los filtros para ver todas las secciones.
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
          ) : etiqueta !== "Todas" && categoria === "Todas" ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-crimson/40 pb-3">
                <h2 className="font-display text-2xl font-bold text-cream">
                  Selección · {etiqueta}
                </h2>
                <span className="rounded-full border border-crimson/65 bg-crimson/20 px-3 py-1 text-xs font-semibold text-red-200">
                  {menus.length} {menus.length === 1 ? "plato" : "platos"}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {menus.map((menu) => {
                  const idMenu = menu._id ?? menu.id;
                  return (
                    <TarjetaPlato
                      key={idMenu}
                      menu={menu}
                      onPedir={manejarPedir}
                      pidiendo={pidiendoId === idMenu}
                    />
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-12">
              {seccionesPorCategoria.map(([nombreCategoria, listaPlatos]) => (
                <div key={nombreCategoria} className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-crimson/40 pb-3">
                    <h2 className="font-display text-2xl font-bold text-cream sm:text-3xl">
                      {nombreCategoria}
                      {etiqueta !== "Todas" && (
                        <span className="ml-2 text-base font-medium text-ember-hover">
                          · {etiqueta}
                        </span>
                      )}
                    </h2>
                    <span className="rounded-full border border-crimson/65 bg-crimson/20 px-3 py-1 text-xs font-semibold text-red-200">
                      {listaPlatos.length} {listaPlatos.length === 1 ? "plato" : "platos"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {listaPlatos.map((menu) => {
                      const idMenu = menu._id ?? menu.id;
                      return (
                        <TarjetaPlato
                          key={idMenu}
                          menu={menu}
                          onPedir={manejarPedir}
                          pidiendo={pidiendoId === idMenu}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Home;
