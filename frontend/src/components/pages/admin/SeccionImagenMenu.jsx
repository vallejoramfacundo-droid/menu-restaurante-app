import { useEffect, useRef, useState } from "react";
import { Image as ImageIcon, Link2, Upload, X } from "lucide-react";
import {
  MAX_BYTES_IMAGEN,
  REGEX_URL_IMAGEN,
  TIPOS_IMAGEN_PERMITIDOS,
} from "../../../helpers/validaciones";
import { FALLBACK_PLATO } from "../../../helpers/formato";

const SeccionImagenMenu = ({
  register,
  errors,
  urlActual,
  archivo,
  onArchivoChange,
  modoInicial = "archivo",
}) => {
  const [modo, setModo] = useState(modoInicial);
  const [errorArchivo, setErrorArchivo] = useState("");
  const [previewArchivo, setPreviewArchivo] = useState("");
  const inputFileRef = useRef(null);

  useEffect(() => {
    return () => {
      if (previewArchivo) URL.revokeObjectURL(previewArchivo);
    };
  }, [previewArchivo]);

  const limpiarArchivo = () => {
    if (previewArchivo) URL.revokeObjectURL(previewArchivo);
    setPreviewArchivo("");
    setErrorArchivo("");
    if (inputFileRef.current) inputFileRef.current.value = "";
    onArchivoChange(null);
  };

  const cambiarModo = (nuevoModo) => {
    setModo(nuevoModo);
    if (nuevoModo === "url") limpiarArchivo();
    else setErrorArchivo("");
  };

  const manejarArchivo = (e) => {
    const seleccionado = e.target.files?.[0];
    if (!seleccionado) return limpiarArchivo();

    if (!TIPOS_IMAGEN_PERMITIDOS.includes(seleccionado.type)) {
      e.target.value = "";
      if (previewArchivo) URL.revokeObjectURL(previewArchivo);
      setPreviewArchivo("");
      setErrorArchivo("Formato no permitido. Usá JPG, PNG o WebP.");
      return onArchivoChange(null);
    }

    if (seleccionado.size > MAX_BYTES_IMAGEN) {
      e.target.value = "";
      if (previewArchivo) URL.revokeObjectURL(previewArchivo);
      setPreviewArchivo("");
      setErrorArchivo("La imagen supera el máximo permitido de 2 MB.");
      return onArchivoChange(null);
    }

    if (previewArchivo) URL.revokeObjectURL(previewArchivo);
    setErrorArchivo("");
    setPreviewArchivo(URL.createObjectURL(seleccionado));
    onArchivoChange(seleccionado);
  };

  const imagenVista = previewArchivo || urlActual;

  return (
    <section className="rounded-xl border border-white/10 bg-espresso/60 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]">
          <ImageIcon className="h-4 w-4 text-gold" aria-hidden="true" />
          Imagen del plato*
        </span>
        <div className="inline-flex rounded-lg border border-white/10 bg-input p-1 text-xs">
          <button
            type="button"
            onClick={() => cambiarModo("archivo")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition cursor-pointer ${
              modo === "archivo"
                ? "bg-ember text-cream"
                : "text-muted hover:text-cream"
            }`}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Subir archivo
          </button>
          <button
            type="button"
            onClick={() => cambiarModo("url")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition cursor-pointer ${
              modo === "url"
                ? "bg-ember text-cream"
                : "text-muted hover:text-cream"
            }`}
          >
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            Usar URL
          </button>
        </div>
      </div>

      {modo === "archivo" ? (
        <div className="space-y-2">
          <label
            htmlFor="menu-imagen-archivo"
            className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-input/60 px-4 py-5 text-center transition hover:border-gold/60 cursor-pointer"
          >
            <Upload className="h-6 w-6 text-gold" aria-hidden="true" />
            <span className="text-sm font-medium text-cream">
              {archivo ? archivo.name : "Seleccioná una imagen para subir a Cloudinary"}
            </span>
            <span className="text-xs text-muted">
              Formatos aceptados: JPG, PNG o WebP (máximo 2 MB)
            </span>
            <input
              ref={inputFileRef}
              id="menu-imagen-archivo"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={manejarArchivo}
              className="sr-only"
            />
          </label>
          {archivo && (
            <button
              type="button"
              onClick={limpiarArchivo}
              className="inline-flex items-center gap-1 text-xs text-muted hover:text-rose-400 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Quitar archivo seleccionado
            </button>
          )}
          {errorArchivo && (
            <p className="text-xs text-rose-400" role="alert">
              {errorArchivo}
            </p>
          )}
        </div>
      ) : (
        <div>
          <label
            htmlFor="menu-imagen-url"
            className="block text-xs font-medium text-muted mb-1.5"
          >
            URL directa de imagen
          </label>
          <input
            id="menu-imagen-url"
            type="url"
            placeholder="https://ejemplo.com/plato.webp"
            className="bistro-input"
            {...register("imagen", {
              validate: (valor) => {
                const limpia = (valor || "").trim();
                if (!limpia) return true;
                return (
                  REGEX_URL_IMAGEN.test(limpia) ||
                  "Ingresá una URL válida terminada en jpg, jpeg, png, webp, avif o svg."
                );
              },
            })}
          />
          {errors.imagen && (
            <p className="mt-1 text-xs text-rose-400">{errors.imagen.message}</p>
          )}
        </div>
      )}

      {imagenVista && (
        <div className="space-y-2 pt-1">
          <p className="text-xs text-muted">
            {previewArchivo ? "Vista previa de la nueva imagen" : "Imagen actual del plato"}
          </p>
          <div className="overflow-hidden rounded-xl border border-white/10 bg-card max-w-xs">
            <img
              src={imagenVista}
              alt="Vista previa del plato"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = FALLBACK_PLATO;
              }}
              className="h-44 w-full object-cover"
            />
          </div>
        </div>
      )}
    </section>
  );
};

export default SeccionImagenMenu;
