import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { REGEX_EMAIL } from "../../helpers/validaciones";
import { SWAL_BISTRO } from "../../helpers/formato";
import IconoBrujulaGastronomica from "../common/IconoBrujulaGastronomica";
import AccesoDemo from "./auth/AccesoDemo";

const Login = () => {
  const { login, loginDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destino = location.state?.from?.pathname || "/";
  const [verPass, setVerPass] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [emailPendiente, setEmailPendiente] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { email: location.state?.email || "", password: "" },
  });

  const rutaPostLogin = (rol) =>
    rol === "admin"
      ? "/administrador"
      : destino === "/login" || destino === "/"
        ? "/carta"
        : destino;

  const darBienvenida = async ({ nombre, rol }) => {
    await Swal.fire({
      icon: "success",
      title: `¡Bienvenido, ${nombre}!`,
      text: "Ingresaste a Para compartir y disfrutar",
      timer: 1300,
      showConfirmButton: false,
      ...SWAL_BISTRO,
    });
    navigate(rutaPostLogin(rol), { replace: true });
  };

  const ingresarDemo = async (rol) => {
    setEnviando(true);
    const res = loginDemo(rol);
    if (res.ok) await darBienvenida(res.usuario);
    else Swal.fire({ icon: "error", title: "No se pudo ingresar", text: res.mensaje, ...SWAL_BISTRO });
    setEnviando(false);
  };

  const onSubmit = async (data) => {
    setEnviando(true);
    setEmailPendiente("");
    try {
      const email = data.email.trim().toLowerCase();
      const res = await login({ email, password: data.password });
      if (res.ok) {
        await darBienvenida(res.usuario);
        return;
      }
      if (res.status === 403 && res.mensaje?.toLowerCase().includes("verificada")) {
        setEmailPendiente(email);
        Swal.fire({ icon: "warning", title: "Cuenta pendiente de verificación", text: res.mensaje, ...SWAL_BISTRO });
        return;
      }
      Swal.fire({ icon: "error", title: "No se pudo iniciar sesión", text: res.mensaje || "Correo o contraseña incorrectos", ...SWAL_BISTRO });
    } catch {
      Swal.fire({ icon: "error", title: "Error de conexión", text: "No se pudo conectar con el servidor.", ...SWAL_BISTRO });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="max-w-md mx-auto py-8 sm:py-12">
      <div className="bistro-card p-6 sm:p-8 shadow-2xl">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-crimson/60 bg-espresso text-ember-hover shadow-md shadow-black/70">
            <IconoBrujulaGastronomica className="h-9 w-9" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Iniciar sesión</h1>
          <p className="text-sm text-muted mt-1">Accedé para realizar tus pedidos o administrar la carta</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2] mb-1.5">
              Correo electrónico*
            </label>
            <input
              id="login-email"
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
                pattern: { value: REGEX_EMAIL, message: "Ingresá un correo electrónico válido" },
              })}
            />
            {errors.email && <p className="text-rose-400 text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2] mb-1.5">
              Contraseña*
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={verPass ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Ingresá tu contraseña"
                className="bistro-input pr-10"
                {...register("password", {
                  required: "La contraseña es obligatoria",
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
            {errors.password && <p className="text-rose-400 text-xs mt-1">{errors.password.message}</p>}
          </div>

          <button type="submit" disabled={enviando} className="btn-ember w-full">
            {enviando ? <><Loader2 className="h-4 w-4 animate-spin" /> Ingresando...</> : <><LogIn className="h-4 w-4" /> Ingresar</>}
          </button>
        </form>

        {emailPendiente && (
          <div className="mt-4 rounded-lg border border-amber-500/35 bg-amber-500/10 p-3 text-center text-xs text-amber-200">
            <p className="mb-1.5">Tu cuenta aún necesita verificación por código.</p>
            <Link to="/verificar" state={{ email: emailPendiente }} className="font-bold text-gold hover:underline">
              Verificar mi cuenta ahora →
            </Link>
          </div>
        )}

        <AccesoDemo deshabilitado={enviando} onIngresar={ingresarDemo} />

        <div className="mt-6 pt-5 border-t border-white/10 text-center text-sm text-muted">
          ¿Todavía no tenés cuenta?{" "}
          <Link to="/registro" className="font-bold text-gold hover:underline">Registrate aquí</Link>
        </div>
      </div>
    </section>
  );
};

export default Login;
