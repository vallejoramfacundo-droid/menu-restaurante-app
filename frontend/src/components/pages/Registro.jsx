import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, UserPlus, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { API_URL } from "../../helpers/apiClient";
import { registrarUsuarioAPI } from "../../helpers/usuariosApi";
import {
  MENSAJE_PASSWORD,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  REGEX_EMAIL,
} from "../../helpers/validaciones";
import { SWAL_BISTRO } from "../../helpers/formato";
import ChecklistPassword from "../common/ChecklistPassword";
import IconoBrujulaGastronomica from "../common/IconoBrujulaGastronomica";

const Registro = () => {
  const { setUsuarioLogueado } = useAuth();
  const navigate = useNavigate();
  const [verPass, setVerPass] = useState(false);
  const [verConfirmar, setVerConfirmar] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorUI, setErrorUI] = useState(null);
  const enviandoRef = useRef(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      nombre: "",
      email: "",
      password: "",
      confirmarPassword: "",
    },
  });

  const passwordActual = useWatch({ control, name: "password" }) || "";
  const confirmarActual = useWatch({ control, name: "confirmarPassword" }) || "";
  const passwordLimpia = passwordActual.trim();
  const confirmarLimpia = confirmarActual.trim();
  const mostrarEstadoCoincidencia = confirmarActual.length > 0;
  const contraseniasCoinciden =
    confirmarLimpia.length > 0 && confirmarLimpia === passwordLimpia;
  const botonDeshabilitado = enviando || isSubmitting;

  const onInvalid = (erroresForm) => {
    const mensajes = Object.values(erroresForm)
      .map((err) => err?.message)
      .filter(Boolean);
    setErrorUI({
      titulo: "Revisá los datos del formulario",
      mensaje: mensajes.join(" · ") || "Hay campos con errores de validación.",
      tipo: "validacion",
    });
  };

  const onSubmit = async (datos) => {
    if (enviandoRef.current) return;
    enviandoRef.current = true;
    setEnviando(true);
    setErrorUI(null);

    try {
      const nombre = String(datos.nombre || "").trim();
      const email = String(datos.email || "").trim().toLowerCase();
      const password = String(datos.password || "").trim();
      const confirmarPassword = String(datos.confirmarPassword || "").trim();

      if (password !== confirmarPassword) {
        setErrorUI({
          titulo: "Las contraseñas no coinciden",
          mensaje: "Asegurate de escribir exactamente la misma contraseña en ambos campos.",
          tipo: "validacion",
        });
        return;
      }

      const res = await registrarUsuarioAPI({
        nombre,
        email,
        password,
      });
      const rawText = await res.text();
      let body = {};
      try {
        body = rawText ? JSON.parse(rawText) : {};
      } catch {
        body = {};
      }

      if (res.ok) {
        if (body.usuario) {
          setUsuarioLogueado(body.usuario);
        }
        await Swal.fire({
          icon: "success",
          title: "¡Cuenta creada!",
          text:
            body.mensaje ||
            "Ya podés entrar a Para compartir y disfrutar con tu contraseña.",
          timer: 1400,
          showConfirmButton: false,
          ...SWAL_BISTRO,
        });
        navigate("/carta", { replace: true });
        return;
      }

      const detalleErrores = Array.isArray(body.errores)
        ? body.errores
            .map((err) => err?.msg || err?.mensaje)
            .filter(Boolean)
            .join(". ")
        : "";
      const mensajeExacto =
        detalleErrores ||
        body.mensaje ||
        body.error ||
        (rawText && rawText.length < 180 ? rawText : "") ||
        `Error HTTP ${res.status}${res.statusText ? ` (${res.statusText})` : ""} al registrar la cuenta.`;

      const tituloError =
        res.status === 409
          ? `Correo ya registrado (HTTP ${res.status})`
          : res.status >= 500
            ? `Error del servidor (HTTP ${res.status})`
            : `Error en el registro (HTTP ${res.status})`;

      setErrorUI({
        titulo: tituloError,
        mensaje: mensajeExacto,
        tipo: res.status === 409 ? "conflicto" : "http",
      });
    } catch (error) {
      setErrorUI({
        titulo: "Error de conexión con el servidor",
        mensaje: `No se pudo conectar con ${API_URL}/usuarios/registro${
          error?.message ? ` (${error.message})` : ""
        }. Verificá tu conexión o el estado del backend.`,
        tipo: "red",
      });
    } finally {
      enviandoRef.current = false;
      setEnviando(false);
    }
  };

  const manejarEnvioFormulario = (e) => {
    if (enviandoRef.current) {
      e.preventDefault();
      return;
    }
    return handleSubmit(onSubmit, onInvalid)(e);
  };

  return (
    <section className="mx-auto max-w-md px-4 py-8 sm:py-12">
      <div className="bistro-card p-6 sm:p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-crimson/60 bg-espresso text-ember-hover shadow-md shadow-black/70">
            <IconoBrujulaGastronomica className="h-9 w-9" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Crear cuenta
          </h1>
          <p className="mt-1 text-sm text-muted">
            Registrate en Para compartir y disfrutar para confirmar y seguir tus pedidos
          </p>
        </div>

        {errorUI && (
          <div
            role="alert"
            aria-live="assertive"
            className={`mb-5 flex items-start justify-between gap-3 rounded-xl border p-3.5 text-xs ${
              errorUI.tipo === "conflicto"
                ? "border-amber-500/50 bg-amber-950/40 text-amber-100"
                : "border-rose-500/50 bg-rose-950/45 text-rose-100"
            }`}
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div className="space-y-0.5">
                <p className="font-semibold">{errorUI.titulo}</p>
                <p className="leading-relaxed opacity-95">{errorUI.mensaje}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setErrorUI(null)}
              aria-label="Cerrar aviso de error"
              className="rounded p-0.5 opacity-75 transition hover:opacity-100 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <form onSubmit={manejarEnvioFormulario} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="registro-nombre"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
            >
              Nombre completo*
            </label>
            <input
              id="registro-nombre"
              type="text"
              maxLength={100}
              placeholder="Ej: Facundo Vallejo"
              aria-invalid={Boolean(errors.nombre)}
              className="bistro-input"
              {...register("nombre", {
                setValueAs: (v) => (typeof v === "string" ? v.trim() : ""),
                required: "El nombre completo es obligatorio",
                minLength: { value: 3, message: "El nombre debe tener entre 3 y 100 caracteres" },
                maxLength: { value: 100, message: "El nombre debe tener entre 3 y 100 caracteres" },
              })}
            />
            {errors.nombre && (
              <p className="mt-1 text-xs text-rose-400">{errors.nombre.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="registro-email"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
            >
              Correo electrónico*
            </label>
            <input
              id="registro-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={120}
              placeholder="cliente@correo.com"
              aria-invalid={Boolean(errors.email)}
              className="bistro-input"
              {...register("email", {
                setValueAs: (v) => (typeof v === "string" ? v.trim().toLowerCase() : ""),
                required: "El correo electrónico es obligatorio",
                maxLength: {
                  value: 120,
                  message: "El correo electrónico no puede superar los 120 caracteres",
                },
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
              htmlFor="registro-password"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
            >
              Contraseña*
            </label>
            <div className="relative">
              <input
                id="registro-password"
                type={verPass ? "text" : "password"}
                autoComplete="new-password"
                maxLength={PASSWORD_MAX_LENGTH}
                placeholder="Elegí tu contraseña (mín. 4 caracteres)"
                aria-describedby="pista-password-registro"
                aria-invalid={Boolean(errors.password)}
                className="bistro-input pr-10"
                {...register("password", {
                  setValueAs: (v) => (typeof v === "string" ? v.trim() : ""),
                  required: "La contraseña es obligatoria",
                  validate: (valor) => {
                    const limpia = typeof valor === "string" ? valor.trim() : "";
                    if (!limpia) return "La contraseña es obligatoria";
                    if (
                      limpia.length < PASSWORD_MIN_LENGTH ||
                      limpia.length > PASSWORD_MAX_LENGTH
                    ) {
                      return MENSAJE_PASSWORD;
                    }
                    return true;
                  },
                })}
              />
              <button
                type="button"
                onClick={() => setVerPass((v) => !v)}
                aria-label={verPass ? "Ocultar contraseña" : "Ver contraseña"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white cursor-pointer"
              >
                {verPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p id="pista-password-registro" className="mt-1.5 text-xs text-muted">
              Elegí la contraseña que quieras (mínimo <strong className="text-cream">4 caracteres</strong>, sin símbolos obligatorios).
            </p>
            {errors.password && (
              <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>
            )}
            <ChecklistPassword password={passwordActual} />
          </div>

          <div>
            <label
              htmlFor="registro-confirmar"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
            >
              Confirmar contraseña*
            </label>
            <div className="relative">
              <input
                id="registro-confirmar"
                type={verConfirmar ? "text" : "password"}
                autoComplete="new-password"
                maxLength={PASSWORD_MAX_LENGTH}
                placeholder="Repetí tu contraseña"
                aria-invalid={
                  Boolean(errors.confirmarPassword) ||
                  (mostrarEstadoCoincidencia && !contraseniasCoinciden)
                }
                className={`bistro-input pr-10 ${
                  mostrarEstadoCoincidencia && !contraseniasCoinciden
                    ? "border-rose-500/70 focus:border-rose-400"
                    : mostrarEstadoCoincidencia && contraseniasCoinciden
                      ? "border-emerald-500/60 focus:border-emerald-400"
                      : ""
                }`}
                {...register("confirmarPassword", {
                  setValueAs: (v) => (typeof v === "string" ? v.trim() : ""),
                  required: "Confirmá tu contraseña",
                  validate: (valor) => {
                    const limpia = typeof valor === "string" ? valor.trim() : "";
                    return limpia === passwordLimpia || "Las contraseñas no coinciden";
                  },
                })}
              />
              <button
                type="button"
                onClick={() => setVerConfirmar((v) => !v)}
                aria-label={verConfirmar ? "Ocultar confirmación" : "Ver confirmación"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white cursor-pointer"
              >
                {verConfirmar ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {mostrarEstadoCoincidencia ? (
              <p
                role="status"
                aria-live="polite"
                className={`mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium ${
                  contraseniasCoinciden ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {contraseniasCoinciden ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Las contraseñas coinciden
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Las contraseñas no coinciden
                  </>
                )}
              </p>
            ) : (
              errors.confirmarPassword && (
                <p className="mt-1 text-xs text-rose-400">
                  {errors.confirmarPassword.message}
                </p>
              )
            )}
          </div>

          <button
            type="submit"
            disabled={botonDeshabilitado}
            aria-busy={botonDeshabilitado}
            className="btn-ember w-full disabled:cursor-not-allowed disabled:opacity-60"
          >
            {botonDeshabilitado ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Creando cuenta...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Registrarme
              </>
            )}
          </button>
        </form>

        <div className="mt-6 space-y-2 border-t border-white/10 pt-5 text-center text-sm text-muted">
          <p>
            ¿Ya tenés cuenta?{" "}
            <Link to="/login" className="font-bold text-gold hover:underline">
              Iniciar sesión
            </Link>
          </p>
          <p className="text-xs">
            ¿Ya te registraste y tenés tu código?{" "}
            <Link to="/verificar" className="font-semibold text-gold hover:underline">
              Verificar cuenta
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
};

export default Registro;
