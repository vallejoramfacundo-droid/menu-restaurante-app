import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  AlertTriangle,
  Info,
  Loader2,
  Plus,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Tag,
  UtensilsCrossed,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import {
  listarCategoriasAPI,
  listarMenusAPI,
  restaurarCartaAPI,
} from "../../../helpers/menusApi";
import { listarUsuariosAdminAPI } from "../../../helpers/usuariosApi";
import { listarPedidosAdminAPI } from "../../../helpers/pedidosApi";
import { SWAL_BISTRO } from "../../../helpers/formato";
import EstadisticasAdmin from "./EstadisticasAdmin";
import TabMenusAdmin from "./TabMenusAdmin";
import TabCategoriasAdmin from "./TabCategoriasAdmin";
import TabPedidosAdmin from "./TabPedidosAdmin";

const PanelAdmin = () => {
  const { usuarioLogueado } = useAuth();
  const [tabActiva, setTabActiva] = useState("menus");
  const [menus, setMenus] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [restaurando, setRestaurando] = useState(false);
  const [error, setError] = useState("");
  const [recargaId, setRecargaId] = useState(0);

  const cargarDatos = useCallback(() => {
    setRecargaId((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let activo = true;

    const obtenerDatos = async () => {
      try {
        const [resMenus, resCategorias, resUsuarios, resPedidos] = await Promise.all([
          listarMenusAPI(),
          listarCategoriasAPI({ todas: true }),
          listarUsuariosAdminAPI().catch(() => null),
          listarPedidosAdminAPI().catch(() => null),
        ]);

        if (!resMenus.ok) {
          const body = await resMenus.json().catch(() => ({}));
          throw new Error(body.mensaje || "No se pudo obtener la lista de menús.");
        }
        if (!resCategorias.ok) {
          const body = await resCategorias.json().catch(() => ({}));
          throw new Error(body.mensaje || "No se pudo obtener la lista de categorías.");
        }

        const dataMenus = await resMenus.json();
        const dataCategorias = await resCategorias.json();
        if (!activo) return;

        setError("");
        setMenus(Array.isArray(dataMenus) ? dataMenus : dataMenus.menus || []);
        setCategorias(
          Array.isArray(dataCategorias) ? dataCategorias : dataCategorias.categorias || [],
        );

        if (resUsuarios?.ok) {
          const dataUsuarios = await resUsuarios.json().catch(() => []);
          if (activo) {
            setUsuarios(
              Array.isArray(dataUsuarios) ? dataUsuarios : dataUsuarios.usuarios || [],
            );
          }
        }
        if (resPedidos?.ok) {
          const dataPedidos = await resPedidos.json().catch(() => []);
          if (activo) {
            setPedidos(
              Array.isArray(dataPedidos) ? dataPedidos : dataPedidos.pedidos || [],
            );
          }
        }
      } catch (err) {
        if (activo) setError(err.message || "Error al cargar los datos del panel.");
      } finally {
        if (activo) setCargando(false);
      }
    };

    obtenerDatos();
    return () => {
      activo = false;
    };
  }, [recargaId]);

  const manejarRestaurarCarta = async () => {
    const confirmacion = await Swal.fire({
      icon: "question",
      title: "¿Restaurar la carta inicial?",
      text: "Se agregarán las categorías y platos base que falten sin duplicar ni borrar los existentes.",
      showCancelButton: true,
      confirmButtonText: "Sí, restaurar",
      cancelButtonText: "Cancelar",
      ...SWAL_BISTRO,
    });
    if (!confirmacion.isConfirmed) return;

    setRestaurando(true);
    try {
      const res = await restaurarCartaAPI();
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.mensaje || "No se pudo restaurar la carta base.");
      }
      await cargarDatos();
      Swal.fire({
        icon: "success",
        title: "Carta restaurada",
        text: `Categorías nuevas: ${data.categoriasInsertadas ?? 0} · Menús nuevos: ${data.menusInsertados ?? 0}`,
        ...SWAL_BISTRO,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "No se pudo restaurar",
        text: err.message || "Error al restaurar la carta.",
        ...SWAL_BISTRO,
      });
    } finally {
      setRestaurando(false);
    }
  };

  const platosDisponibles = menus.filter((m) => m.estado === "disponible").length;
  const categoriasActivas = categorias.filter((c) => c.estado === "activa").length;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:py-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            <ShieldCheck className="h-4 w-4 text-ember" aria-hidden="true" />
            Administración
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-cream">
            Panel de Administración
          </h1>
          <p className="mt-1 text-sm text-muted">
            Bienvenido, <span className="font-semibold text-cream">{usuarioLogueado?.nombre}</span>.
            Gestioná platos, disponibilidad y categorías de Para compartir y disfrutar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={restaurando}
            onClick={manejarRestaurarCarta}
            className="btn-outline-warm px-4 py-2 text-sm"
          >
            {restaurando ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            )}
            Restaurar carta base
          </button>
          <Link to="/administrador/menus/crear" className="btn-ember px-4 py-2 text-sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nuevo plato
          </Link>
        </div>
      </header>

      {usuarioLogueado?.esDemo && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-100">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <p>
            Estás navegando con el <strong>perfil Admin de demostración</strong>. Podés consultar
            la carta y categorías, pero para guardar cambios reales en MongoDB Atlas iniciá sesión
            con tu cuenta administradora desde{" "}
            <Link to="/login" className="font-semibold text-gold underline">
              Iniciar sesión
            </Link>
            .
          </p>
        </div>
      )}

      <section
        aria-label="Resumen rápido de carta"
        className="grid grid-cols-2 gap-4 sm:grid-cols-4"
      >
        <article className="bistro-card p-4">
          <p className="text-xs text-muted">Total de platos</p>
          <p className="mt-1 font-display text-2xl font-bold text-cream">{menus.length}</p>
        </article>
        <article className="bistro-card p-4">
          <p className="text-xs text-muted">Platos disponibles</p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-300">
            {platosDisponibles}
          </p>
        </article>
        <article className="bistro-card p-4">
          <p className="text-xs text-muted">Categorías activas</p>
          <p className="mt-1 font-display text-2xl font-bold text-gold">
            {categoriasActivas} / {categorias.length}
          </p>
        </article>
        <article className="bistro-card p-4">
          <p className="text-xs text-muted">Sin stock</p>
          <p className="mt-1 font-display text-2xl font-bold text-rose-300">
            {menus.length - platosDisponibles}
          </p>
        </article>
      </section>

      <EstadisticasAdmin menus={menus} usuarios={usuarios} pedidos={pedidos} />

      <div
        role="tablist"
        aria-label="Secciones del panel administrador"
        className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tabActiva === "menus"}
          onClick={() => setTabActiva("menus")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition cursor-pointer ${
            tabActiva === "menus"
              ? "bg-ember text-white shadow-sm shadow-crimson/40 hover:bg-ember-hover"
              : "border border-white/10 bg-card text-muted hover:border-crimson/60 hover:text-cream"
          }`}
        >
          <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
          Menús ({menus.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tabActiva === "categorias"}
          onClick={() => setTabActiva("categorias")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition cursor-pointer ${
            tabActiva === "categorias"
              ? "bg-ember text-white shadow-sm shadow-crimson/40 hover:bg-ember-hover"
              : "border border-white/10 bg-card text-muted hover:border-crimson/60 hover:text-cream"
          }`}
        >
          <Tag className="h-4 w-4" aria-hidden="true" />
          Categorías ({categorias.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tabActiva === "pedidos"}
          onClick={() => setTabActiva("pedidos")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition cursor-pointer ${
            tabActiva === "pedidos"
              ? "bg-ember text-white shadow-sm shadow-crimson/40 hover:bg-ember-hover"
              : "border border-white/10 bg-card text-muted hover:border-crimson/60 hover:text-cream"
          }`}
        >
          <ReceiptText className="h-4 w-4" aria-hidden="true" />
          Pedidos ({pedidos.length})
        </button>
      </div>

      {cargando ? (
        <div className="bistro-card flex flex-col items-center gap-3 py-14 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-gold" aria-hidden="true" />
          <p className="text-sm text-muted">Cargando carta y categorías...</p>
        </div>
      ) : error ? (
        <div className="bistro-card flex flex-col items-center gap-4 py-12 text-center">
          <AlertTriangle className="h-9 w-9 text-ember" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-semibold text-cream">
              Error al cargar el panel
            </h2>
            <p className="mt-1 text-sm text-muted">{error}</p>
          </div>
          <button type="button" onClick={cargarDatos} className="btn-outline-warm">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Reintentar
          </button>
        </div>
      ) : tabActiva === "menus" ? (
        <TabMenusAdmin menus={menus} categorias={categorias} onRecargar={cargarDatos} />
      ) : tabActiva === "categorias" ? (
        <TabCategoriasAdmin
          categorias={categorias}
          menus={menus}
          onRecargar={cargarDatos}
        />
      ) : (
        <TabPedidosAdmin pedidos={pedidos} onRecargar={cargarDatos} />
      )}
    </div>
  );
};

export default PanelAdmin;
