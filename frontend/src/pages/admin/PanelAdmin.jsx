import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  deleteCategoria,
  deleteMenu,
  getCategorias,
  getMenu,
  updateCategoria,
  updateMenu
} from "../../services/api";
import { formatearPrecioARS } from "../../utils/format";
import FormularioCategoria from "./FormularioCategoria";
import FormularioMenu from "./FormularioMenu";

function normalizarTexto(texto = "") {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function MiniaturaPlato({ imagen, nombre }) {
  const [errorImg, setErrorImg] = useState(false);

  useEffect(() => {
    setErrorImg(false);
  }, [imagen]);

  if (imagen?.trim() && !errorImg) {
    return (
      <img
        src={imagen}
        alt={nombre}
        loading="lazy"
        onError={() => setErrorImg(true)}
        className="h-12 w-16 shrink-0 rounded-lg object-cover ring-1 ring-stone-200"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-stone-100 to-amber-50 text-amber-600/80 ring-1 ring-stone-200"
    >
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
        <path d="M7 2v20" />
        <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
      </svg>
    </div>
  );
}

export default function PanelAdmin() {
  const [tabActiva, setTabActiva] = useState("platos");
  const [platos, setPlatos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [feedback, setFeedback] = useState(null);

  const [platoEnEdicion, setPlatoEnEdicion] = useState(null);
  const [categoriaEnEdicion, setCategoriaEnEdicion] = useState(null);

  const [busquedaPlatos, setBusquedaPlatos] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("todas");

  const [accionEnCursoId, setAccionEnCursoId] = useState(null);
  const [confirmarEliminarPlatoId, setConfirmarEliminarPlatoId] = useState(null);
  const [confirmarEliminarCatId, setConfirmarEliminarCatId] = useState(null);

  const formPlatoRef = useRef(null);
  const formCategoriaRef = useRef(null);

  const mostrarFeedback = useCallback((tipo, mensaje) => {
    setFeedback({ tipo, mensaje });
  }, []);

  const cargarTodo = useCallback(async () => {
    setCargando(true);
    setErrorCarga("");
    try {
      const [listaCategorias, listaPlatos] = await Promise.all([
        getCategorias(),
        getMenu()
      ]);
      setCategorias(Array.isArray(listaCategorias) ? listaCategorias : []);
      setPlatos(Array.isArray(listaPlatos) ? listaPlatos : []);
    } catch (err) {
      setErrorCarga(
        err.message || "No se pudo conectar con la API del backend."
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarTodo();
  }, [cargarTodo]);

  const conteoPlatosPorCategoria = useMemo(() => {
    const mapa = new Map();
    for (const plato of platos) {
      const catId =
        typeof plato.categoria === "object" && plato.categoria !== null
          ? plato.categoria._id
          : plato.categoria;
      if (catId) {
        mapa.set(catId, (mapa.get(catId) || 0) + 1);
      }
    }
    return mapa;
  }, [platos]);

  const platosFiltrados = useMemo(() => {
    const termino = normalizarTexto(busquedaPlatos.trim());
    return platos.filter((plato) => {
      const catId =
        typeof plato.categoria === "object" && plato.categoria !== null
          ? plato.categoria._id
          : plato.categoria;

      if (filtroCategoria !== "todas" && catId !== filtroCategoria) {
        return false;
      }

      if (!termino) return true;
      const nombre = normalizarTexto(plato.nombre || "");
      const descripcion = normalizarTexto(plato.descripcion || "");
      return nombre.includes(termino) || descripcion.includes(termino);
    });
  }, [platos, busquedaPlatos, filtroCategoria]);

  const resumen = useMemo(() => {
    const disponibles = platos.filter((p) => p.disponible !== false).length;
    const destacados = platos.filter((p) => Boolean(p.destacado)).length;
    const categoriasActivas = categorias.filter(
      (c) => c.activa !== false
    ).length;
    return {
      totalPlatos: platos.length,
      disponibles,
      destacados,
      categoriasActivas,
      totalCategorias: categorias.length
    };
  }, [platos, categorias]);

  // Handlers de Platos
  const handlePlatoGuardado = async (platoGuardado, fueEdicion) => {
    await cargarTodo();
    if (fueEdicion) {
      setPlatoEnEdicion(null);
      mostrarFeedback(
        "exito",
        `Plato "${platoGuardado.nombre}" actualizado correctamente.`
      );
    } else {
      mostrarFeedback(
        "exito",
        `Plato "${platoGuardado.nombre}" agregado a la carta.`
      );
    }
  };

  const handleEditarPlato = (plato) => {
    setPlatoEnEdicion(plato);
    setConfirmarEliminarPlatoId(null);
    formPlatoRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleTogglePlato = async (plato, campo) => {
    const nuevoValor = !plato[campo];
    setAccionEnCursoId(`${plato._id}-${campo}`);
    try {
      const actualizado = await updateMenu(plato._id, { [campo]: nuevoValor });
      setPlatos((prev) =>
        prev.map((item) => (item._id === plato._id ? actualizado : item))
      );
      if (platoEnEdicion?._id === plato._id) {
        setPlatoEnEdicion(actualizado);
      }
      const etiqueta =
        campo === "disponible"
          ? nuevoValor
            ? "marcado como disponible"
            : "marcado como no disponible"
          : nuevoValor
            ? "marcado como destacado"
            : "quitado de destacados";
      mostrarFeedback("exito", `"${plato.nombre}" ${etiqueta}.`);
    } catch (err) {
      mostrarFeedback(
        "error",
        err.message || "No se pudo actualizar el estado del plato."
      );
    } finally {
      setAccionEnCursoId(null);
    }
  };

  const handleEliminarPlato = async (plato) => {
    setAccionEnCursoId(`${plato._id}-delete`);
    try {
      await deleteMenu(plato._id);
      setPlatos((prev) => prev.filter((item) => item._id !== plato._id));
      if (platoEnEdicion?._id === plato._id) {
        setPlatoEnEdicion(null);
      }
      setConfirmarEliminarPlatoId(null);
      mostrarFeedback("exito", `Plato "${plato.nombre}" eliminado.`);
    } catch (err) {
      mostrarFeedback(
        "error",
        err.message || "No se pudo eliminar el plato."
      );
    } finally {
      setAccionEnCursoId(null);
    }
  };

  // Handlers de Categorías
  const handleCategoriaGuardada = async (catGuardada, fueEdicion) => {
    await cargarTodo();
    if (fueEdicion) {
      setCategoriaEnEdicion(null);
      mostrarFeedback(
        "exito",
        `Categoría "${catGuardada.nombre}" actualizada correctamente.`
      );
    } else {
      mostrarFeedback(
        "exito",
        `Categoría "${catGuardada.nombre}" creada correctamente.`
      );
    }
  };

  const handleEditarCategoria = (cat) => {
    setCategoriaEnEdicion(cat);
    setConfirmarEliminarCatId(null);
    formCategoriaRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  };

  const handleToggleCategoriaActiva = async (cat) => {
    const nuevoValor = !cat.activa;
    setAccionEnCursoId(`${cat._id}-activa`);
    try {
      const actualizada = await updateCategoria(cat._id, {
        activa: nuevoValor
      });
      setCategorias((prev) =>
        prev.map((item) => (item._id === cat._id ? actualizada : item))
      );
      if (categoriaEnEdicion?._id === cat._id) {
        setCategoriaEnEdicion(actualizada);
      }
      mostrarFeedback(
        "exito",
        `Categoría "${cat.nombre}" ${nuevoValor ? "activada" : "desactivada"}.`
      );
    } catch (err) {
      mostrarFeedback(
        "error",
        err.message || "No se pudo actualizar el estado de la categoría."
      );
    } finally {
      setAccionEnCursoId(null);
    }
  };

  const handleEliminarCategoria = async (cat) => {
    setAccionEnCursoId(`${cat._id}-delete`);
    try {
      await deleteCategoria(cat._id);
      setCategorias((prev) => prev.filter((item) => item._id !== cat._id));
      if (categoriaEnEdicion?._id === cat._id) {
        setCategoriaEnEdicion(null);
      }
      setConfirmarEliminarCatId(null);
      mostrarFeedback("exito", `Categoría "${cat.nombre}" eliminada.`);
    } catch (err) {
      setConfirmarEliminarCatId(null);
      mostrarFeedback(
        "error",
        err.message || "No se pudo eliminar la categoría."
      );
    } finally {
      setAccionEnCursoId(null);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-stone-50">
      <header className="relative overflow-hidden bg-stone-900 text-amber-50">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.2),transparent_55%)]"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-amber-300">
                Administración
              </p>
              <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Panel de Gestión de Carta
              </h1>
              <p className="mt-1.5 text-sm text-stone-300">
                Creá, editá y organizá los platos y categorías que se muestran en
                el menú público.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={cargarTodo}
                disabled={cargando}
                className="rounded-xl border border-stone-700 bg-stone-800/80 px-4 py-2 text-sm font-medium text-stone-200 transition hover:border-amber-400/50 hover:text-amber-200 disabled:opacity-60"
              >
                {cargando ? "Actualizando..." : "Actualizar"}
              </button>
              <Link
                to="/"
                className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-stone-950 shadow-sm transition hover:bg-amber-400"
              >
                Ver carta pública
              </Link>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-stone-800 bg-stone-950/60 px-4 py-3">
              <p className="text-xs text-stone-400">Total platos</p>
              <p className="mt-0.5 text-xl font-bold text-white">
                {resumen.totalPlatos}
              </p>
            </div>
            <div className="rounded-xl border border-stone-800 bg-stone-950/60 px-4 py-3">
              <p className="text-xs text-stone-400">Disponibles</p>
              <p className="mt-0.5 text-xl font-bold text-emerald-400">
                {resumen.disponibles}
              </p>
            </div>
            <div className="rounded-xl border border-stone-800 bg-stone-950/60 px-4 py-3">
              <p className="text-xs text-stone-400">Destacados</p>
              <p className="mt-0.5 text-xl font-bold text-amber-300">
                {resumen.destacados}
              </p>
            </div>
            <div className="rounded-xl border border-stone-800 bg-stone-950/60 px-4 py-3">
              <p className="text-xs text-stone-400">Categorías activas</p>
              <p className="mt-0.5 text-xl font-bold text-white">
                {resumen.categoriasActivas}
                <span className="text-sm font-normal text-stone-400">
                  {" "}
                  / {resumen.totalCategorias}
                </span>
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {feedback && (
          <div
            role={feedback.tipo === "error" ? "alert" : "status"}
            className={`mb-6 flex items-start justify-between gap-3 rounded-xl border px-4 py-3.5 text-sm shadow-sm ${
              feedback.tipo === "error"
                ? "border-rose-200 bg-rose-50 text-rose-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 font-bold">
                {feedback.tipo === "error" ? "!" : "✓"}
              </span>
              <p className="font-medium">{feedback.mensaje}</p>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Cerrar aviso"
              className="rounded-md px-1.5 py-0.5 text-xs font-semibold opacity-70 transition hover:opacity-100"
            >
              ✕
            </button>
          </div>
        )}

        <div
          role="tablist"
          aria-label="Secciones de administración"
          className="mb-6 flex flex-wrap gap-2 border-b border-stone-200 pb-4"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tabActiva === "platos"}
            onClick={() => setTabActiva("platos")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              tabActiva === "platos"
                ? "bg-stone-900 text-amber-300 shadow-sm"
                : "border border-stone-200 bg-white text-stone-700 hover:border-amber-300 hover:text-stone-900"
            }`}
          >
            <span>Platos</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                tabActiva === "platos"
                  ? "bg-amber-400/20 text-amber-200"
                  : "bg-stone-100 text-stone-600"
              }`}
            >
              {platos.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tabActiva === "categorias"}
            onClick={() => setTabActiva("categorias")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              tabActiva === "categorias"
                ? "bg-stone-900 text-amber-300 shadow-sm"
                : "border border-stone-200 bg-white text-stone-700 hover:border-amber-300 hover:text-stone-900"
            }`}
          >
            <span>Categorías</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                tabActiva === "categorias"
                  ? "bg-amber-400/20 text-amber-200"
                  : "bg-stone-100 text-stone-600"
              }`}
            >
              {categorias.length}
            </span>
          </button>
        </div>

        {errorCarga ? (
          <div
            role="alert"
            className="mx-auto max-w-lg rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm"
          >
            <h2 className="text-lg font-semibold text-stone-900">
              Error de conexión con la API
            </h2>
            <p className="mt-2 text-sm text-stone-600">{errorCarga}</p>
            <p className="mt-1 text-xs text-stone-400">
              Verificá que el servidor backend esté corriendo en el puerto 4000 y
              conectado a MongoDB.
            </p>
            <button
              type="button"
              onClick={cargarTodo}
              className="mt-5 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-amber-300 transition hover:bg-stone-800"
            >
              Reintentar
            </button>
          </div>
        ) : tabActiva === "platos" ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div ref={formPlatoRef} className="lg:col-span-5 lg:sticky lg:top-20">
              <FormularioMenu
                categorias={categorias}
                platoEnEdicion={platoEnEdicion}
                onGuardado={handlePlatoGuardado}
                onCancelar={() => setPlatoEnEdicion(null)}
                onError={(msg) => mostrarFeedback("error", msg)}
              />
            </div>

            <section className="lg:col-span-7">
              <div className="rounded-2xl border border-stone-200 bg-white shadow-sm">
                <div className="flex flex-col gap-3 border-b border-stone-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                  <div>
                    <h2 className="text-base font-bold text-stone-900">
                      Listado de platos
                    </h2>
                    <p className="text-xs text-stone-500">
                      {platosFiltrados.length} de {platos.length} platos visibles
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="search"
                      value={busquedaPlatos}
                      onChange={(e) => setBusquedaPlatos(e.target.value)}
                      placeholder="Buscar plato..."
                      aria-label="Buscar plato en el listado"
                      className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-1.5 text-sm text-stone-900 placeholder-stone-400 outline-none focus:border-amber-500 focus:bg-white"
                    />
                    <select
                      value={filtroCategoria}
                      onChange={(e) => setFiltroCategoria(e.target.value)}
                      aria-label="Filtrar platos por categoría"
                      className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-1.5 text-sm text-stone-900 outline-none focus:border-amber-500 focus:bg-white"
                    >
                      <option value="todas">Todas las categorías</option>
                      {categorias.map((cat) => (
                        <option key={cat._id} value={cat._id}>
                          {cat.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {cargando ? (
                  <div className="space-y-3 p-5 animate-pulse">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="h-16 rounded-xl bg-stone-100" />
                    ))}
                  </div>
                ) : platosFiltrados.length === 0 ? (
                  <div className="p-10 text-center">
                    <p className="text-sm font-medium text-stone-700">
                      {platos.length === 0
                        ? "Todavía no hay platos cargados en el menú."
                        : "Ningún plato coincide con la búsqueda o categoría seleccionada."}
                    </p>
                    {platos.length === 0 && categorias.length === 0 && (
                      <button
                        type="button"
                        onClick={() => setTabActiva("categorias")}
                        className="mt-3 rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-stone-800"
                      >
                        Ir a crear la primera categoría
                      </button>
                    )}
                  </div>
                ) : (
                  <ul className="divide-y divide-stone-100">
                    {platosFiltrados.map((plato) => {
                      const nombreCat =
                        typeof plato.categoria === "object" &&
                        plato.categoria !== null
                          ? plato.categoria.nombre
                          : "Sin categoría";
                      const editandoEste = platoEnEdicion?._id === plato._id;
                      const confirmandoBorrar =
                        confirmarEliminarPlatoId === plato._id;
                      const ocupandoDisp =
                        accionEnCursoId === `${plato._id}-disponible`;
                      const ocupandoDest =
                        accionEnCursoId === `${plato._id}-destacado`;
                      const ocupandoDel =
                        accionEnCursoId === `${plato._id}-delete`;

                      return (
                        <li
                          key={plato._id}
                          className={`p-4 transition sm:px-5 ${
                            editandoEste
                              ? "bg-amber-50/70"
                              : "hover:bg-stone-50/80"
                          }`}
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex min-w-0 items-start gap-3">
                              <MiniaturaPlato
                                imagen={plato.imagen}
                                nombre={plato.nombre}
                              />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="truncate text-sm font-semibold text-stone-900">
                                    {plato.nombre}
                                  </h3>
                                  <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 ring-1 ring-inset ring-amber-200/70">
                                    {nombreCat}
                                  </span>
                                </div>
                                <p className="mt-0.5 text-sm font-bold text-amber-700">
                                  {formatearPrecioARS(plato.precio)}
                                </p>
                                {plato.descripcion && (
                                  <p className="mt-0.5 line-clamp-1 text-xs text-stone-500">
                                    {plato.descripcion}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                              <button
                                type="button"
                                disabled={ocupandoDisp}
                                onClick={() =>
                                  handleTogglePlato(plato, "disponible")
                                }
                                title="Cambiar disponibilidad"
                                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition disabled:opacity-50 ${
                                  plato.disponible !== false
                                    ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                    : "bg-stone-200 text-stone-600 hover:bg-stone-300"
                                }`}
                              >
                                {plato.disponible !== false
                                  ? "Disponible"
                                  : "No disponible"}
                              </button>

                              <button
                                type="button"
                                disabled={ocupandoDest}
                                onClick={() =>
                                  handleTogglePlato(plato, "destacado")
                                }
                                title="Cambiar destacado"
                                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition disabled:opacity-50 ${
                                  plato.destacado
                                    ? "bg-amber-400 text-stone-950 hover:bg-amber-300"
                                    : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                                }`}
                              >
                                {plato.destacado ? "★ Destacado" : "☆ Normal"}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleEditarPlato(plato)}
                                className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 transition hover:border-amber-400 hover:text-stone-950"
                              >
                                Editar
                              </button>

                              {confirmandoBorrar ? (
                                <div className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1">
                                  <button
                                    type="button"
                                    disabled={ocupandoDel}
                                    onClick={() => handleEliminarPlato(plato)}
                                    className="text-xs font-semibold text-rose-700 hover:text-rose-900 disabled:opacity-50"
                                  >
                                    {ocupandoDel ? "..." : "Confirmar"}
                                  </button>
                                  <span className="text-rose-300">|</span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmarEliminarPlatoId(null)
                                    }
                                    className="text-xs font-medium text-stone-600 hover:text-stone-900"
                                  >
                                    No
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmarEliminarPlatoId(plato._id)
                                  }
                                  className="rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-700 transition hover:bg-rose-50"
                                >
                                  Eliminar
                                </button>
                              )}
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </section>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div
              ref={formCategoriaRef}
              className="lg:col-span-5 lg:sticky lg:top-20"
            >
              <FormularioCategoria
                categoriaEnEdicion={categoriaEnEdicion}
                onGuardado={handleCategoriaGuardada}
                onCancelar={() => setCategoriaEnEdicion(null)}
                onError={(msg) => mostrarFeedback("error", msg)}
              />
            </div>

            <section className="lg:col-span-7">
              <div className="rounded-2xl border border-stone-200 bg-white shadow-sm">
                <div className="border-b border-stone-100 p-4 sm:p-5">
                  <h2 className="text-base font-bold text-stone-900">
                    Listado de categorías
                  </h2>
                  <p className="text-xs text-stone-500">
                    Ordenadas por campo <code>orden</code> y nombre. No se pueden
                    eliminar categorías con platos asociados.
                  </p>
                </div>

                {cargando ? (
                  <div className="space-y-3 p-5 animate-pulse">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="h-14 rounded-xl bg-stone-100" />
                    ))}
                  </div>
                ) : categorias.length === 0 ? (
                  <div className="p-10 text-center text-sm text-stone-600">
                    Todavía no hay categorías cargadas. Creá la primera desde el
                    formulario.
                  </div>
                ) : (
                  <ul className="divide-y divide-stone-100">
                    {categorias.map((cat) => {
                      const cantPlatos = conteoPlatosPorCategoria.get(cat._id) || 0;
                      const editandoEsta = categoriaEnEdicion?._id === cat._id;
                      const confirmandoBorrar =
                        confirmarEliminarCatId === cat._id;
                      const ocupandoActiva =
                        accionEnCursoId === `${cat._id}-activa`;
                      const ocupandoDel =
                        accionEnCursoId === `${cat._id}-delete`;

                      return (
                        <li
                          key={cat._id}
                          className={`p-4 transition sm:px-5 ${
                            editandoEsta
                              ? "bg-amber-50/70"
                              : "hover:bg-stone-50/80"
                          }`}
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex h-6 min-w-[1.75rem] items-center justify-center rounded-md bg-stone-900 px-1.5 text-xs font-bold text-amber-300">
                                  #{cat.orden ?? 0}
                                </span>
                                <h3 className="text-sm font-semibold text-stone-900">
                                  {cat.nombre}
                                </h3>
                                <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                                  {cantPlatos === 1
                                    ? "1 plato"
                                    : `${cantPlatos} platos`}
                                </span>
                              </div>
                              {cat.descripcion && (
                                <p className="mt-1 text-xs text-stone-500">
                                  {cat.descripcion}
                                </p>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                              <button
                                type="button"
                                disabled={ocupandoActiva}
                                onClick={() => handleToggleCategoriaActiva(cat)}
                                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition disabled:opacity-50 ${
                                  cat.activa !== false
                                    ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                    : "bg-stone-200 text-stone-600 hover:bg-stone-300"
                                }`}
                              >
                                {cat.activa !== false ? "Activa" : "Inactiva"}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleEditarCategoria(cat)}
                                className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 transition hover:border-amber-400 hover:text-stone-950"
                              >
                                Editar
                              </button>

                              {confirmandoBorrar ? (
                                <div className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1">
                                  <button
                                    type="button"
                                    disabled={ocupandoDel}
                                    onClick={() => handleEliminarCategoria(cat)}
                                    className="text-xs font-semibold text-rose-700 hover:text-rose-900 disabled:opacity-50"
                                  >
                                    {ocupandoDel ? "..." : "Confirmar"}
                                  </button>
                                  <span className="text-rose-300">|</span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmarEliminarCatId(null)
                                    }
                                    className="text-xs font-medium text-stone-600 hover:text-stone-900"
                                  >
                                    No
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmarEliminarCatId(cat._id)
                                  }
                                  className="rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-700 transition hover:bg-rose-50"
                                >
                                  Eliminar
                                </button>
                              )}
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
