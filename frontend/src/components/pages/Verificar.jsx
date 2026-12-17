import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  CheckCircle2,
  Loader2,
  MailCheck,
  RefreshCw,
} from "lucide-react";
import {
  reenviarCodigoAPI,
  verificarCuentaAPI,
} from "../../helpers/usuariosApi";
import { REGEX_EMAIL } from "../../helpers/validaciones";
import { SWAL_BISTRO } from "../../helpers/formato";

const COOLDOWN_SEGUNDOS = 60;

const Verificar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const emailInicial = location.state?.email || "";
  const recienRegistrado = Boolean(location.state?.recienRegistrado);

  const [verificando, setVerificando] = useState(false);
  const [reenviando, setReenviando] = useState(false);
  const [esperaReenvio, setEsperaReenvio] = useState(
    recienRegistrado ? COOLDOWN_SEGUNDOS : 0,
  );

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: emailInicial,
      codigo: "",
    },
  });

  const emailActual = useWatch({ control, name: "email" }) || "";

  useEffect(() => {
    if (esperaReenvio <= 0) return;
    const timer = setInterval(() => {
      setEsperaReenvio((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [esperaReenvio]);

  const onSubmit = async (datos) => {
    setVerificando(true);
    try {
      const email = datos.email.trim().toLowerCase();
      const codigo = datos.codigo.trim();
      const res = await verificarCuentaAPI(email, codigo);
      const body = await res.json().catch(() => ({}));

      if (res.ok) {
        await Swal.fire({
          icon: "success",
          title: "¡Cuenta verificada!",
          text:
            body.mensaje ||
            "Tu cuenta fue verificada correctamente. Ya podés iniciar sesión.",
          confirmButtonText: "Ir a iniciar sesión",
          ...SWAL_BISTRO,
        });
        navigate("/login", { replace: true, state: { email } });
        return;
      }

      const detalleErrores = Array.isArray(body.errores)
        ? body.errores.map((err) => err.msg || err.mensaje).join(". ")
        : "";
      Swal.fire({
        icon: "error",
        title: "No se pudo verificar",
        text: detalleErrores || body.mensaje || "El código ingresado no es válido.",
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
      setVerificando(false);
    }
  };

  const manejarReenviar = async () => {
    const email = emailActual.trim().toLowerCase();
    if (!REGEX_EMAIL.test(email)) {
      Swal.fire({
        icon: "warning",
        title: "Correo inválido",
        text: "Ingresá un correo electrónico válido antes de solicitar un nuevo código.",
        ...SWAL_BISTRO,
      });
      return;
    }

    setReenviando(true);
    try {
      const res = await reenviarCodigoAPI(email);
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        setEsperaReenvio(COOLDOWN_SEGUNDOS);
        Swal.fire({
          icon: "success",
          title: "Código reenviado",
          text:
            body.mensaje ||
            "Enviamos un nuevo código de 6 dígitos. Tiene validez por 15 minutos.",
          ...SWAL_BISTRO,
        });
        return;
      }

      Swal.fire({
        icon: "error",
        title: "No se pudo reenviar",
        text: body.mensaje || "Verificá que el correo esté registrado y pendiente.",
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
      setReenviando(false);
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-8 sm:py-12">
      <div className="bistro-card p-6 sm:p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-crimson/55 bg-crimson/25 text-ember-hover">
            <MailCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Verificar cuenta
          </h1>
          <p className="mt-1 text-sm text-muted">
            Ingresá el código de 6 dígitos enviado a tu correo electrónico
          </p>
        </div>

        {recienRegistrado && (
          <div className="mb-5 rounded-lg border border-crimson/60 bg-crimson/20 px-4 py-3 text-xs text-cream">
            Revisá tu bandeja de entrada o spam. El código tiene una validez de{" "}
            <strong className="text-red-200">15 minutos</strong>.
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="verificar-email"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
            >
              Correo electrónico*
            </label>
            <input
              id="verificar-email"
              type="email"
              maxLength={80}
              placeholder="cliente@correo.com"
              className="bistro-input"
              {...register("email", {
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
              htmlFor="verificar-codigo"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
            >
              Código de verificación (6 dígitos)*
            </label>
            <input
              id="verificar-codigo"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="000000"
              className="bistro-input text-center font-mono text-2xl tracking-[0.45em]"
              {...register("codigo", {
                required: "Ingresá el código de 6 dígitos",
                pattern: {
                  value: /^\d{6}$/,
                  message: "El código debe contener exactamente 6 números",
                },
                onChange: (e) => {
                  const soloNumeros = e.target.value.replace(/\D/g, "").slice(0, 6);
                  setValue("codigo", soloNumeros, { shouldValidate: true });
                },
              })}
            />
            {errors.codigo && (
              <p className="mt-1 text-xs text-rose-400">{errors.codigo.message}</p>
            )}
          </div>

          <button type="submit" disabled={verificando} className="btn-ember w-full">
            {verificando ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Verificando...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Confirmar cuenta
              </>
            )}
          </button>
        </form>

        <div className="mt-5 rounded-xl border border-white/10 bg-espresso/60 p-4 text-center">
          <p className="text-xs text-muted">¿No recibiste el código o venció?</p>
          <button
            type="button"
            disabled={reenviando || esperaReenvio > 0}
            onClick={manejarReenviar}
            className="btn-outline-warm mt-2.5 w-full py-2 text-xs"
          >
            {reenviando ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Enviando código...
              </>
            ) : esperaReenvio > 0 ? (
              `Podés reenviar en ${esperaReenvio}s`
            ) : (
              <>
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Reenviar código de verificación
              </>
            )}
          </button>
        </div>

        <div className="mt-6 border-t border-white/10 pt-5 text-center text-sm text-muted">
          <Link to="/login" className="font-bold text-gold hover:underline">
            ← Volver a iniciar sesión
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Verificar;
