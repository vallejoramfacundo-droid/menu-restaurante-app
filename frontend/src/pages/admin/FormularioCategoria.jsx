import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { createCategoria, updateCategoria } from "../../services/api";

const VALORES_INICIALES = {
  nombre: "",
  descripcion: "",
  orden: 0,
  activa: true
};

export default function FormularioCategoria({
  categoriaEnEdicion,
  onGuardado,
  onCancelar,
  onError
}) {
  const esEdicion = Boolean(categoriaEnEdicion?._id);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: VALORES_INICIALES
  });

  useEffect(() => {
    if (categoriaEnEdicion) {
      reset({
        nombre: categoriaEnEdicion.nombre || "",
        descripcion: categoriaEnEdicion.descripcion || "",
        orden: categoriaEnEdicion.orden ?? 0,
        activa: categoriaEnEdicion.activa !== false
      });
    } else {
      reset(VALORES_INICIALES);
    }
  }, [categoriaEnEdicion, reset]);

  const onSubmit = async (valores) => {
    const payload = {
      nombre: valores.nombre.trim(),
      descripcion: (valores.descripcion || "").trim(),
      orden: Number(valores.orden) || 0,
      activa: Boolean(valores.activa)
    };

    try {
      const resultado = esEdicion
        ? await updateCategoria(categoriaEnEdicion._id, payload)
        : await createCategoria(payload);

      if (!esEdicion) {
        reset(VALORES_INICIALES);
      }

      if (onGuardado) {
        await onGuardado(resultado, esEdicion);
      }
    } catch (err) {
      const mensaje =
        err.message ||
        (esEdicion
          ? "No se pudo actualizar la categoría."
          : "No se pudo crear la categoría.");
      if (onError) onError(mensaje);
    }
  };

  const handleCancelar = () => {
    reset(VALORES_INICIALES);
    if (onCancelar) onCancelar();
  };

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-3 border-b border-stone-100 pb-4">
        <div>
          <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-200/80">
            {esEdicion ? "Modo edición" : "Nueva categoría"}
          </span>
          <h2 className="mt-2 text-lg font-bold text-stone-900">
            {esEdicion
              ? `Editar "${categoriaEnEdicion.nombre}"`
              : "Crear categoría"}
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

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="categoria-nombre"
            className="mb-1.5 block text-sm font-medium text-stone-700"
          >
            Nombre <span className="text-rose-600">*</span>
          </label>
          <input
            id="categoria-nombre"
            type="text"
            placeholder="Ej. Entradas, Parrilla, Postres"
            {...register("nombre", {
              required: "El nombre de la categoría es obligatorio",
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

        <div>
          <label
            htmlFor="categoria-descripcion"
            className="mb-1.5 block text-sm font-medium text-stone-700"
          >
            Descripción
          </label>
          <textarea
            id="categoria-descripcion"
            rows={2}
            placeholder="Breve descripción de la sección..."
            {...register("descripcion")}
            className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
          <div>
            <label
              htmlFor="categoria-orden"
              className="mb-1.5 block text-sm font-medium text-stone-700"
            >
              Orden de visualización
            </label>
            <input
              id="categoria-orden"
              type="number"
              min="0"
              step="1"
              {...register("orden", {
                validate: (v) => {
                  const num = Number(v);
                  if (!Number.isFinite(num)) return "Ingresá un número válido";
                  if (num < 0) return "El orden no puede ser negativo";
                  return true;
                }
              })}
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
            />
            {errors.orden && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.orden.message}
              </p>
            )}
          </div>

          <label className="flex h-[42px] cursor-pointer items-center gap-2.5 rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 text-sm font-medium text-stone-800">
            <input
              type="checkbox"
              {...register("activa")}
              className="h-4 w-4 rounded border-stone-300 text-amber-600 focus:ring-amber-500"
            />
            <span>Categoría activa</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex flex-1 items-center justify-center rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-amber-300 shadow-sm transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting
              ? "Guardando..."
              : esEdicion
                ? "Guardar cambios"
                : "Crear categoría"}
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
    </div>
  );
}
