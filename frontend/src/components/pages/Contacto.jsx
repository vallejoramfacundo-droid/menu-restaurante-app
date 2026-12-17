import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import Swal from "sweetalert2";
import {
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { enviarContactoAPI } from "../../helpers/usuariosApi";
import { REGEX_EMAIL } from "../../helpers/validaciones";
import { SWAL_BISTRO } from "../../helpers/formato";
import IconoBrujulaGastronomica from "../common/IconoBrujulaGastronomica";

const Contacto = () => {
  const { usuarioLogueado } = useAuth();
  const [enviando, setEnviando] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      nombre: usuarioLogueado?.nombre || "",
      email: usuarioLogueado?.email || "",
      mensaje: "",
    },
  });

  const mensajeActual = useWatch({ control, name: "mensaje" }) || "";

  const onSubmit = async (datos) => {
    setEnviando(true);
    try {
      const res = await enviarContactoAPI({
        nombre: datos.nombre.trim(),
        email: datos.email.trim().toLowerCase(),
        mensaje: datos.mensaje.trim(),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const detalle = Array.isArray(body.errores)
          ? body.errores.map((err) => err.msg || err.mensaje).join(". ")
          : "";
        throw new Error(detalle || body.mensaje || "No se pudo enviar tu consulta.");
      }

      reset({
        nombre: usuarioLogueado?.nombre || "",
        email: usuarioLogueado?.email || "",
        mensaje: "",
      });

      Swal.fire({
        icon: "success",
        title: "Consulta enviada",
        text:
          body.mensaje ||
          "Recibimos tu mensaje. Te responderemos a la brevedad.",
        ...SWAL_BISTRO,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "No se pudo enviar",
        text: error.message || "Error al enviar el formulario de contacto.",
        ...SWAL_BISTRO,
      });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:py-14">
      <header>
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          <IconoBrujulaGastronomica className="h-5 w-5 shrink-0 text-ember-hover" />
          Escribinos
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-cream sm:text-4xl">
          Contacto y Reservas
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          ¿Tenés una consulta sobre eventos, reservas grupales o menú especial? Envianos tu
          mensaje y te respondemos por correo.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7">
          <div className="bistro-card p-6 sm:p-8">
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="contacto-nombre"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
                >
                  Tu nombre*
                </label>
                <input
                  id="contacto-nombre"
                  type="text"
                  maxLength={80}
                  placeholder="Ej: Facundo Vallejo"
                  className="bistro-input"
                  {...register("nombre", {
                    required: "Tu nombre es obligatorio",
                    minLength: { value: 3, message: "Mínimo 3 caracteres" },
                    maxLength: { value: 80, message: "Máximo 80 caracteres" },
                  })}
                />
                {errors.nombre && (
                  <p className="mt-1 text-xs text-rose-400">{errors.nombre.message}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contacto-email"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
                >
                  Correo electrónico*
                </label>
                <input
                  id="contacto-email"
                  type="email"
                  maxLength={80}
                  placeholder="tu@correo.com"
                  className="bistro-input"
                  {...register("email", {
                    required: "Tu correo electrónico es obligatorio",
                    pattern: {
                      value: REGEX_EMAIL,
                      message: "Ingresá un correo electrónico válido",
                    },
                  })}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contacto-mensaje"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
                >
                  Mensaje*
                </label>
                <textarea
                  id="contacto-mensaje"
                  rows={5}
                  maxLength={600}
                  placeholder="Contanos tu consulta, fecha tentativa o cantidad de personas..."
                  className="bistro-input resize-y"
                  {...register("mensaje", {
                    required: "El mensaje es obligatorio",
                    minLength: { value: 10, message: "Mínimo 10 caracteres" },
                    maxLength: { value: 600, message: "Máximo 600 caracteres" },
                  })}
                />
                <div className="mt-1 flex items-center justify-between text-xs">
                  <span className="text-rose-400">{errors.mensaje?.message || ""}</span>
                  <span className="text-muted">{mensajeActual.length}/600</span>
                </div>
              </div>

              <button type="submit" disabled={enviando} className="btn-ember w-full">
                {enviando ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Enviando consulta...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Enviar mensaje
                  </>
                )}
              </button>
            </form>
          </div>
        </section>

        <aside className="space-y-4 lg:col-span-5">
          <div className="bistro-card space-y-5 p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-cream">
              Dónde encontrarnos
            </h2>
            <ul className="space-y-4 text-sm text-muted">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-cream">Dirección</p>
                  <p>Av. Aconquija 1450, Yerba Buena, Tucumán</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-cream">Horarios de atención</p>
                  <p>Martes a Domingo · 12:00 a 15:30 y 20:00 a 00:30</p>
                  <p className="text-xs text-muted">Lunes cerrado por descanso del equipo</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-cream">Teléfono</p>
                  <p>+54 381 555-0194</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-cream">Correo</p>
                  <p>contacto@paracompartirydisfrutar.com</p>
                </div>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Contacto;
