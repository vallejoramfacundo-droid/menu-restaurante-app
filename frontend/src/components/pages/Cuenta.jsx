import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Mail,
  ReceiptText,
  Save,
  ShieldCheck,
  User,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { actualizarPerfilAPI } from "../../helpers/usuariosApi";
import { REGEX_PASSWORD } from "../../helpers/validaciones";
import { SWAL_BISTRO } from "../../helpers/formato";
import ChecklistPassword from "../common/ChecklistPassword";

const Cuenta = () => {
  const { usuarioLogueado, setUsuarioLogueado, esAdmin } = useAuth();
  const [verPass, setVerPass] = useState(false);
  const [verConfirmar, setVerConfirmar] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      nombre: usuarioLogueado?.nombre || "",
      password: "",
      confirmarPassword: "",
    },
  });

  const passwordNueva = useWatch({ control, name: "password" }) || "";

  const onSubmit = async (datos) => {
    if (usuarioLogueado?.esDemo) {
      Swal.fire({
        icon: "info",
        title: "Perfil de demostración",
        text: "Los perfiles demo no modifican datos en la base de datos. Iniciá sesión con una cuenta registrada para editar tu perfil.",
        ...SWAL_BISTRO,
      });
      return;
    }

    setGuardando(true);
    try {
      const payload = { nombre: datos.nombre.trim() };
      if (datos.password) payload.password = datos.password;

      const res = await actualizarPerfilAPI(payload);
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const detalle = Array.isArray(body.errores)
          ? body.errores.map((err) => err.msg || err.mensaje).join(". ")
          : "";
        throw new Error(detalle || body.mensaje || "No se pudo actualizar tu cuenta.");
      }

      if (body.usuario) {
        setUsuarioLogueado(body.usuario);
        reset({
          nombre: body.usuario.nombre,
          password: "",
          confirmarPassword: "",
        });
      }

      Swal.fire({
        icon: "success",
        title: "Perfil actualizado",
        text: body.mensaje || "Tus datos se guardaron correctamente.",
        timer: 1600,
        showConfirmButton: false,
        ...SWAL_BISTRO,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "No se pudo guardar",
        text: error.message || "Error al actualizar tu perfil.",
        ...SWAL_BISTRO,
      });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:py-12">
      <header>
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          <User className="h-4 w-4 text-ember" aria-hidden="true" />
          Perfil personal
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-cream">Mi Cuenta</h1>
        <p className="mt-1 text-sm text-muted">
          Consultá tu estado de cuenta y actualizá tu nombre o contraseña cuando lo necesites.
        </p>
      </header>

      {usuarioLogueado?.esDemo && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-100">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <p>
            Estás usando una cuenta de demostración local. Los cambios de perfil requieren una
            cuenta real registrada en MongoDB Atlas.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <aside className="space-y-4 md:col-span-5">
          <div className="bistro-card space-y-4 p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-crimson/55 bg-crimson/25 text-ember-hover">
                {esAdmin ? (
                  <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                ) : (
                  <User className="h-6 w-6" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold text-cream truncate">
                  {usuarioLogueado?.nombre}
                </h2>
                <span className="inline-block rounded-full border border-crimson/60 bg-crimson/25 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-red-200">
                  {esAdmin ? "Administrador" : "Cliente"}
                </span>
              </div>
            </div>

            <dl className="space-y-2.5 border-t border-white/10 pt-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-muted">
                  <Mail className="h-4 w-4 text-gold" aria-hidden="true" />
                  Correo
                </dt>
                <dd className="truncate font-medium text-cream">{usuarioLogueado?.email}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-muted">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  Estado
                </dt>
                <dd className="font-medium capitalize text-emerald-300">
                  {usuarioLogueado?.estado || "activo"}
                </dd>
              </div>
              {!esAdmin && (
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-1.5 text-muted">
                    <ReceiptText className="h-4 w-4 text-gold" aria-hidden="true" />
                    Pedidos realizados
                  </dt>
                  <dd className="font-semibold text-gold">
                    {usuarioLogueado?.cantidadPedidos ?? 0}
                  </dd>
                </div>
              )}
            </dl>

            <div className="border-t border-white/10 pt-4">
              <Link
                to={esAdmin ? "/administrador" : "/pedidos"}
                className="btn-outline-warm w-full py-2 text-sm"
              >
                {esAdmin ? "Ir al Panel de Administración" : "Ver mis pedidos"}
              </Link>
            </div>
          </div>
        </aside>

        <section className="md:col-span-7">
          <div className="bistro-card p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-cream">
              Actualizar datos
            </h2>
            <p className="mt-1 text-xs text-muted">
              Dejá el campo de contraseña vacío si solo querés cambiar tu nombre.
            </p>

            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="mt-5 space-y-4"
            >
              <div>
                <label
                  htmlFor="cuenta-nombre"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
                >
                  Nombre completo*
                </label>
                <input
                  id="cuenta-nombre"
                  type="text"
                  maxLength={100}
                  className="bistro-input"
                  {...register("nombre", {
                    required: "El nombre es obligatorio",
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
                  htmlFor="cuenta-password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
                >
                  Nueva contraseña (opcional)
                </label>
                <div className="relative">
                  <input
                    id="cuenta-password"
                    type={verPass ? "text" : "password"}
                    maxLength={18}
                    placeholder="Dejar vacío para mantener la actual"
                    className="bistro-input pr-10"
                    {...register("password", {
                      validate: (valor) =>
                        !valor ||
                        REGEX_PASSWORD.test(valor) ||
                        "Debe tener 8-18 caracteres, mayúscula, minúscula, número y símbolo",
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
                {errors.password && (
                  <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>
                )}
                {passwordNueva && <ChecklistPassword password={passwordNueva} />}
              </div>

              {passwordNueva && (
                <div>
                  <label
                    htmlFor="cuenta-confirmar"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
                  >
                    Confirmar nueva contraseña*
                  </label>
                  <div className="relative">
                    <input
                      id="cuenta-confirmar"
                      type={verConfirmar ? "text" : "password"}
                      maxLength={18}
                      placeholder="Repetí la nueva contraseña"
                      className="bistro-input pr-10"
                      {...register("confirmarPassword", {
                        validate: (valor) =>
                          !passwordNueva ||
                          valor === passwordNueva ||
                          "Las contraseñas no coinciden",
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
              )}

              <div className="pt-2">
                <button type="submit" disabled={guardando} className="btn-ember w-full">
                  {guardando ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Guardando cambios...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" aria-hidden="true" />
                      Guardar cambios
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Cuenta;
