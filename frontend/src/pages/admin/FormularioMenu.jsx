import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  createMenu,
  getCategorias,
  getMenuById,
  updateMenu
} from "../../services/api";

const VALORES_INICIALES = {
  nombre: "",
  categoria: "",
  descripcion: "",
  precio: "",
  imagen: "",
  disponible: true,
  destacado: false
};

function extraerCategoriaId(plato) {
  if (!plato?.categoria) return "";
  return typeof plato.categoria === "object"
    ? plato.categoria._id || ""
    : plato.categoria;
}

export default function FormularioMenu({
  categorias: categoriasProp,
  platoEnEdicion: platoProp,
  onGuardado,
  onCancelar,
  onError
}) {
  const esEmbebido = Array.isArray(categoriasProp) || Boolean(onGuardado);
  const { id: routeId } = useParams();
  const navigate = useNavigate();

  const [categoriasLocales, setCategoriasLocales] = useState([]);
  const [platoLocal, setPlatoLocal] = useState(null);
  const [cargandoInicial, setCargandoInicial] = useState(!esEmbebido);
  const [errorLocal, setErrorLocal] = useState("");
  const [previewError, setPreviewError] = useState(false);

  const categorias = categoriasProp ?? categoriasLocales;
  const platoActual = platoProp !== undefined ? platoProp : platoLocal;
  const esEdicion = Boolean(platoActual?._id);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: VALORES_INICIALES
  });

  const imagenUrl = watch("imagen");

  useEffect(() => {
    setPreviewError(false);
  }, [imagenUrl]);

  useEffect(() => {
    if (esEmbebido) return;

    let cancelado = false;
    const cargarDatos = async () => {
      setCargandoInicial(true);
      setErrorLocal("");
      try {
        const cats = await getCategorias();
        if (!cancelado) setCategoriasLocales(Array.isArray(cats) ? cats : []);

        if (routeId) {
          const plato = await getMenuById(routeId);
          if (!cancelado) setPlatoLocal(plato);
        }
      } catch (err) {
        if (!cancelado) {
          setErrorLocal(err.message || "Error al cargar los datos del formulario.");
        }
      } finally {
        if (!cancelado) setCargandoInicial(false);
      }
    };

    cargarDatos();
    return () => {
      cancelado = true;
    };
  }, [esEmbebido, routeId]);

  useEffect(() => {
    if (platoActual) {
      reset({
        nombre: platoActual.nombre || "",
        categoria: extraerCategoriaId(platoActual),
        descripcion: platoActual.descripcion || "",
        precio: platoActual.precio ?? "",
        imagen: platoActual.imagen || "",
        disponible: platoActual.disponible !== false,
        destacado: Boolean(platoActual.destacado)
      });
    } else {
      reset(VALORES_INICIALES);
    }
  }, [platoActual, reset]);

  const onSubmit = async (valores) => {
    setErrorLocal("");
    const payload = {
      nombre: valores.nombre.trim(),
      categoria: valores.categoria,
      descripcion: (valores.descripcion || "").trim(),
      precio: Number(valores.precio),
      imagen: (valores.imagen || "").trim(),
      disponible: Boolean(valores.disponible),
      destacado: Boolean(valores.destacado)
    };

    try {
      const resultado = esEdicion
        ? await updateMenu(platoActual._id, payload)
        : await createMenu(payload);

      if (!esEdicion) {
        reset(VALORES_INICIALES);
      }

      if (onGuardado) {
        await onGuardado(resultado, esEdicion);
      } else {
        navigate("/admin");
      }
    } catch (err) {
      const mensaje =
        err.message ||
        (esEdicion
          ? "No se pudo actualizar el plato."
          : "No se pudo crear el plato.");
      setErrorLocal(mensaje);
      if (onError) onError(mensaje);
    }
  };

  const handleCancelar = () => {
    reset(VALORES_INICIALES);
    setErrorLocal("");
    if (onCancelar) {
      onCancelar();
    } else {
      navigate("/admin");
    }
  };

  const tieneUrlImagen = Boolean(imagenUrl?.trim());
  const sinCategorias = categorias.length === 0;

  const contenidoFormulario = (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-3 border-b border-stone-100 pb-4">
        <div>
          <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-200/80">
            {esEdicion ? "Modo edición" : "Nuevo plato"}
          </span>
          <h2 className="mt-2 text-lg font-bold text-stone-900">
            {esEdicion ? `Editar "${platoActual.nombre}"` : "Cargar plato al menú"}
          </h2>
        </div>

        {esEdicion && (
          <button
            type="button"
            onClick={handleCancelar}
            className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
          >
            Cancelar
          </button>
        )}
      </div>

      {errorLocal && !esEmbebido && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {errorLocal}
        </div>
      )}

      {cargandoInicial ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-10 rounded-xl bg-stone-100" />
          <div className="h-10 rounded-xl bg-stone-100" />
          <div className="h-24 rounded-xl bg-stone-100" />
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="plato-nombre"
              className="mb-1.5 block text-sm font-medium text-stone-700"
            >
              Nombre del plato <span className="text-rose-600">*</span>
            </label>
            <input
              id="plato-nombre"
              type="text"
              placeholder="Ej. Milanesa a la napolitana"
              {...register("nombre", {
                required: "El nombre del plato es obligatorio",
                validate: (v) =>
                  v.trim().length >= 2 ||
                  "El nombre debe tener al menos 2 caracteres"
              })}
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
            />
            {errors.nombre && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.nombre.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="plato-categoria"
                className="mb-1.5 block text-sm font-medium text-stone-700"
              >
                Categoría <span className="text-rose-600">*</span>
              </label>
              <select
                id="plato-categoria"
                disabled={sinCategorias}
                {...register("categoria", {
                  required: "Seleccioná una categoría"
                })}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 disabled:bg-stone-100 disabled:text-stone-400"
              >
                <option value="">
                  {sinCategorias
                    ? "Creá una categoría primero"
                    : "Seleccionar categoría..."}
                </option>
                {categorias.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.nombre}
                    {cat.activa === false ? " (Inactiva)" : ""}
                  </option>
                ))}
              </select>
              {errors.categoria && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.categoria.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="plato-precio"
                className="mb-1.5 block text-sm font-medium text-stone-700"
              >
                Precio (ARS) <span className="text-rose-600">*</span>
              </label>
              <input
                id="plato-precio"
                type="number"
                step="any"
                min="0"
                placeholder="8500"
                {...register("precio", {
                  required: "El precio es obligatorio",
                  validate: (v) => {
                    const num = Number(v);
                    if (!Number.isFinite(num)) return "Ingresá un número válido";
                    if (num < 0) return "El precio no puede ser negativo";
                    return true;
                  }
                })}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
              />
              {errors.precio && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.precio.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="plato-descripcion"
              className="mb-1.5 block text-sm font-medium text-stone-700"
            >
              Descripción
            </label>
            <textarea
              id="plato-descripcion"
              rows={3}
              placeholder="Ingredientes, guarnición o notas de preparación..."
              {...register("descripcion")}
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="plato-imagen"
              className="mb-1.5 block text-sm font-medium text-stone-700"
            >
              Imagen (URL)
            </label>
            <input
              id="plato-imagen"
              type="url"
              placeholder="https://images.unsplash.com/..."
              {...register("imagen", {
                validate: (v) => {
                  const valor = (v || "").trim();
                  if (!valor) return true;
                  try {
                    const parsed = new URL(valor);
                    return (
                      parsed.protocol === "http:" ||
                      parsed.protocol === "https:" ||
                      "La URL debe comenzar con http:// o https://"
                    );
                  } catch {
                    return "Ingresá una URL válida (o dejá el campo vacío)";
                  }
                }
              })}
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
            />
            {errors.imagen && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.imagen.message}
              </p>
            )}

            <div className="mt-3 overflow-hidden rounded-xl border border-stone-200 bg-stone-50">
              {tieneUrlImagen && !previewError ? (
                <div className="relative aspect-[16/9] w-full bg-stone-100">
                  <img
                    src={imagenUrl.trim()}
                    alt="Vista previa del plato"
                    onError={() => setPreviewError(true)}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-2 right-2 rounded-md bg-stone-900/75 px-2 py-0.5 text-[11px] font-medium text-amber-200 backdrop-blur-sm">
                    Vista previa
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-3 px-4 py-3 text-xs text-stone-500">
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 ring-1 ring-amber-200/70"
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <path d="m21 15-5-5L5 21" />
                    </svg>
                  </span>
                  <span>
                    {previewError
                      ? "No se pudo cargar la vista previa de esa URL. Revisá el enlace o dejalo vacío para usar el fallback."
                      : "Pegá una URL de imagen para ver la vista previa en vivo. Si queda vacío, se mostrará el fallback elegante."}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-stone-800">
              <input
                type="checkbox"
                {...register("disponible")}
                className="h-4 w-4 rounded border-stone-300 text-amber-600 focus:ring-amber-500"
              />
              <span>Disponible en carta</span>
            </label>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-stone-800">
              <input
                type="checkbox"
                {...register("destacado")}
                className="h-4 w-4 rounded border-stone-300 text-amber-600 focus:ring-amber-500"
              />
              <span>Plato destacado</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="submit"
              disabled={isSubmitting || sinCategorias}
              className="inline-flex flex-1 items-center justify-center rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-amber-300 shadow-sm transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? "Guardando..."
                : esEdicion
                  ? "Guardar cambios"
                  : "Crear plato"}
            </button>

            {esEdicion && (
              <button
                type="button"
                onClick={handleCancelar}
                className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
              >
                Cancelar edición
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );

  if (esEmbebido) {
    return contenidoFormulario;
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <div className="mb-4">
        <Link
          to="/admin"
          className="text-sm font-medium text-amber-700 hover:text-amber-800 hover:underline"
        >
          ← Volver al panel de administración
        </Link>
      </div>
      {contenidoFormulario}
    </main>
  );
}
