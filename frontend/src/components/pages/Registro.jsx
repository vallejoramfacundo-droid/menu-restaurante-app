import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { Eye, EyeOff, Loader2, UserPlus } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { registrarUsuarioAPI } from "../../helpers/usuariosApi";
import { MENSAJE_PASSWORD, REGEX_EMAIL, REGEX_PASSWORD } from "../../helpers/validaciones";
import { SWAL_BISTRO } from "../../helpers/formato";
import ChecklistPassword from "../common/ChecklistPassword";
import IconoBrujulaGastronomica from "../common/IconoBrujulaGastronomica";

const Registro = () => {
  const { setUsuarioLogueado } = useAuth();
  const navigate = useNavigate();
  const [verPass, setVerPass] = useState(false);
  const [verConfirmar, setVerConfirmar] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: {
      nombre: "",
      email: "",
      password: "",
      confirmarPassword: "",
    },
  });

  const passwordActual = useWatch({ control, name: "password" }) || "";

  const onSubmit = async (datos) => {
    setEnviando(true);
    try {
      const email = datos.email.trim().toLowerCase();
      const res = await registrarUsuarioAPI({
        nombre: datos.nombre.trim(),
        email,
        password: datos.password,
      });
      const body = await res.json().catch(() => ({}));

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
        ? body.errores.map((err) => err.msg || err.mensaje).join(". ")
        : "";
      Swal.fire({
        icon: res.status === 409 ? "warning" : "error",
        title:
          res.status === 409 ? "Correo ya registrado" : "No se pudo completar el registro",
        text: detalleErrores || body.mensaje || "Revisá los datos ingresados.",
        ...SWAL_BISTRO,
      });
    } catch {
      Swal.fire({
        icon: "error",
        title: "Error de conexión",
        text: "No se pudo conectar con el servidor.",
        ...SWAL_BISTRO,
      });
    } finally {
      setEnviando(false);
    }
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

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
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
              className="bistro-input"
              {...register("nombre", {
                required: "El nombre completo es obligatorio",
                minLength: { value: 3, message: "Mínimo 3 caracteres" },
                maxLength: { value: 100, message: "Máximo 100 caracteres" },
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
              className="bistro-input"
              {...register("email", {
                setValueAs: (v) => (typeof v === "string" ? v.trim() : ""),
                required: "El correo electrónico es obligatorio",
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
                maxLength={60}
                placeholder="Elegí tu contraseña (mín. 4 caracteres)"
                aria-describedby="pista-password-registro"
                className="bistro-input pr-10"
                {...register("password", {
                  required: "La contraseña es obligatoria",
                  pattern: {
                    value: REGEX_PASSWORD,
                    message: MENSAJE_PASSWORD,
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
                maxLength={60}
                placeholder="Repetí tu contraseña"
                className="bistro-input pr-10"
                {...register("confirmarPassword", {
                  required: "Confirmá tu contraseña",
                  validate: (valor) =>
                    valor === passwordActual || "Las contraseñas no coinciden",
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
            {errors.confirmarPassword && (
              <p className="mt-1 text-xs text-rose-400">
                {errors.confirmarPassword.message}
              </p>
            )}
          </div>

          <button type="submit" disabled={enviando} className="btn-ember w-full">
            {enviando ? (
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
