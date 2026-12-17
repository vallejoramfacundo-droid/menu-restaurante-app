import { useMemo, useState } from "react";
import Swal from "sweetalert2";
import {
  Check,
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  Tag,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import {
  actualizarCategoriaAPI,
  cambiarEstadoCategoriaAPI,
  crearCategoriaAPI,
  eliminarCategoriaAPI,
} from "../../../helpers/menusApi";
import { SWAL_BISTRO } from "../../../helpers/formato";

const TabCategoriasAdmin = ({ categorias = [], menus = [], onRecargar }) => {
  const [nuevoNombre, setNuevoNombre] = useState("");
  const [creando, setCreando] = useState(false);
  const [errorForm, setErrorForm] = useState("");
  const [procesandoId, setProcesandoId] = useState(null);
  const [editandoId, setEditandoId] = useState(null);
  const [nombreEditado, setNombreEditado] = useState("");

  const platosPorCategoria = useMemo(() => {
    const mapa = new Map();
    menus.forEach((menu) => {
      const cat = menu.categoria || "";
      mapa.set(cat, (mapa.get(cat) || 0) + 1);
    });
    return mapa;
  }, [menus]);

  const extraerError = (data, fallback) => {
    if (Array.isArray(data?.errores) && data.errores.length > 0) {
      return data.errores.map((e) => e.msg || e.mensaje).join(". ");
    }
    return data?.mensaje || fallback;
  };

  const manejarCrear = async (e) => {
    e.preventDefault();
    const nombreLimpio = nuevoNombre.trim();
    if (nombreLimpio.length < 2 || nombreLimpio.length > 60) {
      setErrorForm("El nombre debe tener entre 2 y 60 caracteres.");
      return;
    }

    setErrorForm("");
    setCreando(true);
    try {
      const res = await crearCategoriaAPI({ nombre: nombreLimpio, estado: "activa" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(extraerError(data, "No se pudo crear la categoría."));
      }
      setNuevoNombre("");
      await onRecargar();
      Swal.fire({
        icon: "success",
        title: "Categoría creada",
        timer: 1300,
        showConfirmButton: false,
        ...SWAL_BISTRO,
      });
    } catch (error) {
      setErrorForm(error.message || "Error al crear la categoría.");
    } finally {
      setCreando(false);
    }
  };

  const iniciarEdicion = (categoria) => {
    setEditandoId(categoria._id);
    setNombreEditado(categoria.nombre);
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    setNombreEditado("");
  };

  const guardarEdicion = async (categoria) => {
    const limpio = nombreEditado.trim();
    if (limpio.length < 2 || limpio.length > 60) {
      Swal.fire({
        icon: "warning",
        title: "Nombre inválido",
        text: "El nombre debe tener entre 2 y 60 caracteres.",
        ...SWAL_BISTRO,
      });
      return;
    }

    setProcesandoId(categoria._id);
    try {
      const res = await actualizarCategoriaAPI(categoria._id, { nombre: limpio });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(extraerError(data, "No se pudo renombrar la categoría."));
      }
      cancelarEdicion();
      await onRecargar();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error al editar",
        text: error.message || "No se pudo actualizar la categoría.",
        ...SWAL_BISTRO,
      });
    } finally {
      setProcesandoId(null);
    }
  };

  const alternarEstado = async (categoria) => {
    const nuevoEstado = categoria.estado === "activa" ? "inactiva" : "activa";
    setProcesandoId(categoria._id);
    try {
      const res = await cambiarEstadoCategoriaAPI(categoria._id, nuevoEstado);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(extraerError(data, "No se pudo cambiar el estado."));
      }
      await onRecargar();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message || "No se pudo actualizar el estado de la categoría.",
        ...SWAL_BISTRO,
      });
    } finally {
      setProcesandoId(null);
    }
  };

  const manejarEliminar = async (categoria) => {
    const cantidadPlatos = platosPorCategoria.get(categoria.nombre) || 0;
    const confirmacion = await Swal.fire({
      icon: "warning",
      title: `¿Eliminar "${categoria.nombre}"?`,
      text:
        cantidadPlatos > 0
          ? `Hay ${cantidadPlatos} plato(s) con esta categoría en la carta. ¿Querés eliminarla igual?`
          : "Esta acción no se puede deshacer.",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      ...SWAL_BISTRO,
    });
    if (!confirmacion.isConfirmed) return;

    setProcesandoId(categoria._id);
    try {
      const res = await eliminarCategoriaAPI(categoria._id);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(extraerError(data, "No se pudo eliminar la categoría."));
      }
      await onRecargar();
      Swal.fire({
        icon: "success",
        title: "Categoría eliminada",
        timer: 1300,
        showConfirmButton: false,
        ...SWAL_BISTRO,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "No se pudo eliminar",
        text: error.message || "Error al eliminar la categoría.",
        ...SWAL_BISTRO,
      });
    } finally {
      setProcesandoId(null);
    }
  };

  return (
    <section aria-label="Gestión de categorías" className="space-y-4">
      <form
        onSubmit={manejarCrear}
        className="bistro-card flex flex-col gap-3 p-5 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label
            htmlFor="nueva-categoria"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
          >
            Nueva categoría gastronómica
          </label>
          <input
            id="nueva-categoria"
            type="text"
            maxLength={60}
            value={nuevoNombre}
            onChange={(e) => {
              setNuevoNombre(e.target.value);
              if (errorForm) setErrorForm("");
            }}
            placeholder="Ej: Vinos, Guarniciones, Cafetería..."
            className="bistro-input"
          />
          {errorForm && (
            <p className="mt-1 text-xs text-rose-400" role="alert">
              {errorForm}
            </p>
          )}
        </div>
        <button type="submit" disabled={creando} className="btn-ember shrink-0">
          {creando ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="h-4 w-4" aria-hidden="true" />
          )}
          Agregar categoría
        </button>
      </form>

      {categorias.length === 0 ? (
        <div className="bistro-card py-12 text-center text-sm text-muted">
          No hay categorías cargadas todavía.
        </div>
      ) : (
        <div className="bistro-card overflow-x-auto p-0">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-white/10 bg-espresso/60 text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3.5">Categoría</th>
                <th className="px-4 py-3.5 text-center">Platos asociados</th>
                <th className="px-4 py-3.5">Estado</th>
                <th className="px-4 py-3.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {categorias.map((categoria) => {
                const ocupado = procesandoId === categoria._id;
                const activa = categoria.estado === "activa";
                const editando = editandoId === categoria._id;
                const cantidadPlatos = platosPorCategoria.get(categoria.nombre) || 0;

                return (
                  <tr
                    key={categoria._id}
                    className="transition hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-3.5">
                      {editando ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            maxLength={60}
                            value={nombreEditado}
                            onChange={(e) => setNombreEditado(e.target.value)}
                            aria-label="Editar nombre de categoría"
                            className="bistro-input py-1.5 text-sm"
                          />
                          <button
                            type="button"
                            disabled={ocupado}
                            onClick={() => guardarEdicion(categoria)}
                            aria-label="Guardar nombre"
                            className="rounded-lg bg-emerald-500/20 p-2 text-emerald-300 hover:bg-emerald-500/30 cursor-pointer"
                          >
                            <Check className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={cancelarEdicion}
                            aria-label="Cancelar edición"
                            className="rounded-lg bg-white/10 p-2 text-muted hover:text-cream cursor-pointer"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-2 font-semibold text-cream">
                          <Tag className="h-4 w-4 text-gold" aria-hidden="true" />
                          {categoria.nombre}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-center text-muted">
                      {cantidadPlatos}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        disabled={ocupado}
                        onClick={() => alternarEstado(categoria)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
                          activa
                            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                            : "border-amber-500/40 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25"
                        }`}
                      >
                        {ocupado ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : activa ? (
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {activa ? "Activa" : "Inactiva"}
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        {!editando && (
                          <button
                            type="button"
                            disabled={ocupado}
                            onClick={() => iniciarEdicion(categoria)}
                            className="inline-flex items-center gap-1 rounded-lg border border-crimson/65 bg-crimson/15 px-2.5 py-1.5 text-xs font-semibold text-red-200 transition hover:border-ember-hover hover:bg-ember hover:text-white cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            Renombrar
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={ocupado}
                          onClick={() => manejarEliminar(categoria)}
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

export default TabCategoriasAdmin;
