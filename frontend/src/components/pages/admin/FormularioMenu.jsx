import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { ArrowLeft, Loader2, Save, UtensilsCrossed } from "lucide-react";
import { API_URL, apiJson } from "../../../helpers/apiClient";
import { SWAL_BISTRO } from "../../../helpers/formato";
import { ETIQUETAS_MENU, REGEX_URL_IMAGEN } from "../../../helpers/validaciones";
import SeccionImagenMenu from "./SeccionImagenMenu";

const CATEGORIAS_POR_DEFECTO = [
  "Entradas",
  "Parrilla",
  "Pastas",
  "Ensaladas",
  "Postres",
  "Bebidas",
];

const FormularioMenu = () => {
  const { id } = useParams();
  const modoEditar = Boolean(id);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      nombre: "",
      precio: "",
      categoria: "",
      estado: "disponible",
      detalle: "",
      ingredientes: "",
      etiquetas: [],
      imagen: "",
    },
  });

  const [categorias, setCategorias] = useState(CATEGORIAS_POR_DEFECTO);
  const [archivo, setArchivo] = useState(null);
  const [cargando, setCargando] = useState(modoEditar);
  const [error, setError] = useState("");
  const urlActual = useWatch({ control, name: "imagen" }) || "";
  const etiquetasSeleccionadas = useWatch({ control, name: "etiquetas" }) || [];

  useEffect(() => {
    let activo = true;
    const cargarCategorias = async () => {
      try {
        const res = await apiJson("/categorias?todas=true");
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
        // Mantiene las categorías por defecto si el backend no está disponible
      }
    };
    cargarCategorias();
    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    if (!modoEditar) return;
    let activo = true;
    const cargarMenu = async () => {
      setError("");
      try {
        const res = await apiJson(`/menus/${id}`, { auth: true });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.mensaje || "No se pudo cargar el plato solicitado.");
        }
        const data = await res.json();
        const menu = data.menu ?? data;
        if (!activo) return;

        setValue("nombre", menu.nombre ?? "");
        setValue("precio", menu.precio ?? "");
        setValue("categoria", menu.categoria ?? "");
        setValue("estado", menu.estado ?? "disponible");
        setValue("detalle", menu.detalle ?? menu.descripcion ?? "");
        setValue(
          "ingredientes",
          Array.isArray(menu.ingredientes)
            ? menu.ingredientes.join(", ")
            : menu.ingredientes ?? "",
        );
        setValue("etiquetas", Array.isArray(menu.etiquetas) ? menu.etiquetas : []);
        setValue("imagen", menu.imagen ?? "");

        if (menu.categoria) {
          setCategorias((prev) =>
            prev.includes(menu.categoria) ? prev : [...prev, menu.categoria],
          );
        }
      } catch (e) {
        if (activo) setError(e.message || "Error al cargar el plato.");
      } finally {
        if (activo) setCargando(false);
      }
    };
    cargarMenu();
    return () => {
      activo = false;
    };
  }, [id, modoEditar, setValue]);

  const alternarEtiqueta = (etiqueta) => {
    const existe = etiquetasSeleccionadas.includes(etiqueta);
    const siguientes = existe
      ? etiquetasSeleccionadas.filter((item) => item !== etiqueta)
      : [...etiquetasSeleccionadas, etiqueta];
    setValue("etiquetas", siguientes, { shouldDirty: true });
  };

  const onSubmit = async (datos) => {
    setError("");
    const urlLimpia = (datos.imagen || "").trim();

    if (!archivo && !urlLimpia) {
      setError("Debés subir un archivo de imagen o ingresar una URL válida.");
      return;
    }

    if (!archivo && !REGEX_URL_IMAGEN.test(urlLimpia)) {
      setError("La URL de imagen no tiene un formato válido (jpg, jpeg, png, webp, avif o svg).");
      return;
    }

    const ingredientes = (datos.ingredientes || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const etiquetas = Array.isArray(datos.etiquetas)
      ? datos.etiquetas.filter((et) => ETIQUETAS_MENU.includes(et))
      : [];

    const path = modoEditar ? `/menus/${id}` : "/menus";
    const method = modoEditar ? "PUT" : "POST";

    try {
      let res;
      if (archivo) {
        const formData = new FormData();
        formData.append("nombre", datos.nombre.trim());
        formData.append("precio", String(Number(datos.precio)));
        formData.append("categoria", datos.categoria.trim());
        formData.append("estado", datos.estado || "disponible");
        formData.append("detalle", datos.detalle.trim());
        formData.append("ingredientes", JSON.stringify(ingredientes));
        formData.append("etiquetas", JSON.stringify(etiquetas));
        formData.append("imagen", archivo);

        res = await fetch(`${API_URL}${path}`, {
          method,
          credentials: "include",
          body: formData,
        });
      } else {
        res = await apiJson(path, {
          method,
          auth: true,
          body: {
            nombre: datos.nombre.trim(),
            precio: Number(datos.precio),
            categoria: datos.categoria.trim(),
            estado: datos.estado || "disponible",
            detalle: datos.detalle.trim(),
            ingredientes,
            etiquetas,
            imagen: urlLimpia,
          },
        });
      }

      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const detalleErrores = Array.isArray(body.errores)
          ? body.errores.map((err) => err.msg || err.mensaje).join(". ")
          : "";
        throw new Error(
          detalleErrores || body.mensaje || "No se pudo guardar el plato.",
        );
      }

      await Swal.fire({
        icon: "success",
        title: modoEditar ? "Plato actualizado" : "Plato creado",
        text: modoEditar
          ? "Los cambios se guardaron correctamente en la carta."
          : "El nuevo plato ya forma parte de la carta.",
        timer: 1600,
        showConfirmButton: false,
        ...SWAL_BISTRO,
      });
      navigate("/administrador");
    } catch (e) {
      const mensaje = e.message || "Error al guardar el plato.";
      setError(mensaje);
      Swal.fire({
        icon: "error",
        title: "No se pudo guardar",
        text: mensaje,
        ...SWAL_BISTRO,
      });
    }
  };

  if (cargando) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-20 text-center">
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-gold" aria-hidden="true" />
        <p className="mt-3 text-sm text-muted">Cargando información del plato...</p>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/administrador"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-gold hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Volver al panel de administración
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-cream flex items-center gap-2.5">
            <UtensilsCrossed className="h-6 w-6 text-ember" aria-hidden="true" />
            {modoEditar ? "Editar plato" : "Nuevo plato"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {modoEditar
              ? "Actualizá los datos, etiquetas o imagen del plato seleccionado."
              : "Completá los datos para sumar un nuevo plato a la carta de Para compartir y disfrutar."}
          </p>
        </div>
      </div>

      <div className="bistro-card p-6 sm:p-8">
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="menu-nombre"
                className="block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2] mb-1.5"
              >
                Nombre del plato*
              </label>
              <input
                id="menu-nombre"
                type="text"
                maxLength={100}
                placeholder="Ej: Bife de chorizo a las brasas"
                className="bistro-input"
                {...register("nombre", {
                  required: "El nombre del plato es obligatorio.",
                  minLength: { value: 3, message: "Mínimo 3 caracteres." },
                  maxLength: { value: 100, message: "Máximo 100 caracteres." },
                })}
              />
              {errors.nombre && (
                <p className="mt-1 text-xs text-rose-400">{errors.nombre.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="menu-precio"
                className="block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2] mb-1.5"
              >
                Precio (ARS)*
              </label>
              <input
                id="menu-precio"
                type="number"
                min={50}
                max={1000000}
                step="1"
                placeholder="Ej: 14500"
                className="bistro-input"
                {...register("precio", {
                  required: "El precio es obligatorio.",
                  valueAsNumber: true,
                  min: { value: 50, message: "El precio mínimo es $50." },
                  max: { value: 1000000, message: "El precio máximo es $1.000.000." },
                  validate: (val) => !Number.isNaN(val) || "Ingresá un precio numérico válido.",
                })}
              />
              {errors.precio && (
                <p className="mt-1 text-xs text-rose-400">{errors.precio.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="menu-categoria"
                className="block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2] mb-1.5"
              >
                Categoría*
              </label>
              <select
                id="menu-categoria"
                className="bistro-input"
                {...register("categoria", {
                  required: "Seleccioná una categoría.",
                  minLength: { value: 2, message: "Categoría inválida." },
                  maxLength: { value: 60, message: "Máximo 60 caracteres." },
                })}
              >
                <option value="">Seleccionar categoría...</option>
                {categorias.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.categoria && (
                <p className="mt-1 text-xs text-rose-400">{errors.categoria.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="menu-estado"
                className="block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2] mb-1.5"
              >
                Disponibilidad
              </label>
              <select
                id="menu-estado"
                className="bistro-input"
                {...register("estado")}
              >
                <option value="disponible">Disponible</option>
                <option value="no_disponible">No disponible</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="menu-ingredientes"
                className="block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2] mb-1.5"
              >
                Ingredientes (separados por coma)
              </label>
              <input
                id="menu-ingredientes"
                type="text"
                placeholder="Ej: Bife de chorizo, chimichurri, papas rústicas"
                className="bistro-input"
                {...register("ingredientes")}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="menu-detalle"
                className="block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2] mb-1.5"
              >
                Descripción / Detalle*
              </label>
              <textarea
                id="menu-detalle"
                rows={3}
                maxLength={500}
                placeholder="Describí el plato, su punto de cocción y guarnición..."
                className="bistro-input resize-y"
                {...register("detalle", {
                  required: "El detalle del plato es obligatorio.",
                  minLength: { value: 10, message: "Mínimo 10 caracteres." },
                  maxLength: { value: 500, message: "Máximo 500 caracteres." },
                })}
              />
              {errors.detalle && (
                <p className="mt-1 text-xs text-rose-400">{errors.detalle.message}</p>
              )}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2] mb-2">
              Etiquetas dietarias y destacadas
            </span>
            <div className="flex flex-wrap gap-2">
              {ETIQUETAS_MENU.map((etiqueta) => {
                const activa = etiquetasSeleccionadas.includes(etiqueta);
                return (
                  <button
                    key={etiqueta}
                    type="button"
                    aria-pressed={activa}
                    onClick={() => alternarEtiqueta(etiqueta)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                      activa
                        ? "border-ember-hover bg-crimson/35 text-red-200"
                        : "border-white/15 bg-input text-muted hover:border-crimson/70 hover:text-cream"
                    }`}
                  >
                    {etiqueta}
                  </button>
                );
              })}
            </div>
          </div>

          <SeccionImagenMenu
            register={register}
            errors={errors}
            urlActual={urlActual}
            archivo={archivo}
            onArchivoChange={setArchivo}
            modoInicial={modoEditar ? "url" : "archivo"}
          />

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={() => navigate("/administrador")}
              className="btn-outline-warm"
            >
              Cancelar
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-ember">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  {modoEditar ? "Guardar cambios" : "Crear plato"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};

export default FormularioMenu;
