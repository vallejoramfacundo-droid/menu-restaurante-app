import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import { cambiarEstadoMenuAPI, eliminarMenuAPI } from "../../../helpers/menusApi";
import { FALLBACK_PLATO, SWAL_BISTRO, formatoMoneda } from "../../../helpers/formato";

const normalizar = (texto = "") =>
  texto
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const TabMenusAdmin = ({ menus = [], categorias = [], onRecargar }) => {
  const [busqueda, setBusqueda] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("Todas");
  const [estadoFiltro, setEstadoFiltro] = useState("todos");
  const [procesandoId, setProcesandoId] = useState(null);

  const nombresCategorias = useMemo(() => {
    const set = new Set(categorias.map((c) => c.nombre));
    menus.forEach((m) => {
      if (m.categoria) set.add(m.categoria);
    });
    return [...set].sort((a, b) => a.localeCompare(b, "es"));
  }, [categorias, menus]);

  const menusFiltrados = useMemo(() => {
    const termino = normalizar(busqueda.trim());
    return menus.filter((menu) => {
      if (categoriaFiltro !== "Todas" && menu.categoria !== categoriaFiltro) return false;
      if (estadoFiltro !== "todos" && menu.estado !== estadoFiltro) return false;
      if (!termino) return true;
      return (
        normalizar(menu.nombre).includes(termino) ||
        normalizar(menu.categoria).includes(termino) ||
        normalizar(menu.detalle).includes(termino)
      );
    });
  }, [menus, busqueda, categoriaFiltro, estadoFiltro]);

  const manejarCambioEstado = async (menu) => {
    const nuevoEstado =
      menu.estado === "disponible" ? "no_disponible" : "disponible";
    setProcesandoId(menu._id);
    try {
      const res = await cambiarEstadoMenuAPI(menu._id, nuevoEstado);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.mensaje || "No se pudo cambiar la disponibilidad.");
      }
      await onRecargar();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "No se pudo actualizar",
        text: error.message || "Error al cambiar el estado del plato.",
        ...SWAL_BISTRO,
      });
    } finally {
      setProcesandoId(null);
    }
  };

  const manejarEliminar = async (menu) => {
    const confirmacion = await Swal.fire({
      icon: "warning",
      title: `¿Eliminar "${menu.nombre}"?`,
      text: "Esta acción eliminará el plato de la carta de forma permanente.",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      ...SWAL_BISTRO,
    });
    if (!confirmacion.isConfirmed) return;

    setProcesandoId(menu._id);
    try {
      const res = await eliminarMenuAPI(menu._id);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.mensaje || "No se pudo eliminar el plato.");
      }
      await onRecargar();
      Swal.fire({
        icon: "success",
        title: "Plato eliminado",
        timer: 1400,
        showConfirmButton: false,
        ...SWAL_BISTRO,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "No se pudo eliminar",
        text: error.message || "Error al eliminar el plato.",
        ...SWAL_BISTRO,
      });
    } finally {
      setProcesandoId(null);
    }
  };

  return (
    <section aria-label="Gestión de menús" className="space-y-4">
      <div className="bistro-card grid grid-cols-1 gap-3 p-4 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <label htmlFor="admin-buscar-menu" className="sr-only">
            Buscar plato
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            id="admin-buscar-menu"
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar plato por nombre o categoría..."
            className="bistro-input pl-10"
          />
        </div>

        <div className="md:col-span-3">
          <label htmlFor="admin-cat-menu" className="sr-only">
            Filtrar por categoría
          </label>
          <select
            id="admin-cat-menu"
            value={categoriaFiltro}
            onChange={(e) => setCategoriaFiltro(e.target.value)}
            className="bistro-input"
          >
            <option value="Todas">Todas las categorías</option>
            {nombresCategorias.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="admin-estado-menu" className="sr-only">
            Filtrar por disponibilidad
          </label>
          <select
            id="admin-estado-menu"
            value={estadoFiltro}
            onChange={(e) => setEstadoFiltro(e.target.value)}
            className="bistro-input"
          >
            <option value="todos">Todos los estados</option>
            <option value="disponible">Disponibles</option>
            <option value="no_disponible">No disponibles</option>
          </select>
        </div>

        <div className="flex items-center justify-end md:col-span-2">
          <Link
            to="/administrador/menus/crear"
            className="btn-ember w-full px-3 py-2.5 text-sm"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nuevo plato
          </Link>
        </div>
      </div>

      {menusFiltrados.length === 0 ? (
        <div className="bistro-card py-12 text-center text-sm text-muted">
          No hay platos que coincidan con los filtros actuales.
        </div>
      ) : (
        <div className="bistro-card overflow-x-auto p-0">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-white/10 bg-espresso/60 text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3.5">Plato</th>
                <th className="px-4 py-3.5">Categoría</th>
                <th className="px-4 py-3.5">Precio</th>
                <th className="px-4 py-3.5 text-center">Pedidos</th>
                <th className="px-4 py-3.5">Disponibilidad</th>
                <th className="px-4 py-3.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {menusFiltrados.map((menu) => {
                const ocupado = procesandoId === menu._id;
                const disponible = menu.estado === "disponible";
                return (
                  <tr
                    key={menu._id}
                    className="transition hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={menu.imagen || FALLBACK_PLATO}
                          alt={menu.nombre}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = FALLBACK_PLATO;
                          }}
                          className="h-12 w-12 shrink-0 rounded-lg object-cover border border-white/10"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-cream truncate">
                            {menu.nombre}
                          </p>
                          {Array.isArray(menu.etiquetas) && menu.etiquetas.length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-1">
                              {menu.etiquetas.map((et) => (
                                <span
                                  key={et}
                                  className="rounded-full border border-crimson/60 bg-crimson/20 px-2 py-0.5 text-[10px] font-medium text-red-200"
                                >
                                  {et}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-muted">{menu.categoria}</td>
                    <td className="px-4 py-3.5 font-semibold text-gold">
                      {formatoMoneda(menu.precio)}
                    </td>
                    <td className="px-4 py-3.5 text-center text-muted">
                      {menu.vecesPedido ?? 0}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        disabled={ocupado}
                        onClick={() => manejarCambioEstado(menu)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
                          disponible
                            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                            : "border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                        }`}
                      >
                        {ocupado ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : disponible ? (
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {disponible ? "Disponible" : "No disponible"}
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/administrador/menus/editar/${menu._id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-crimson/65 bg-crimson/15 px-2.5 py-1.5 text-xs font-semibold text-red-200 transition hover:border-ember-hover hover:bg-ember hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Editar
                        </Link>
                        <button
                          type="button"
                          disabled={ocupado}
                          onClick={() => manejarEliminar(menu)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 px-2.5 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default TabMenusAdmin;
