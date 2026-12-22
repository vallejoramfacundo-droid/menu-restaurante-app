import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Users,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { usePedido } from "../../context/PedidoContext";
import IconoBrujulaGastronomica from "../common/IconoBrujulaGastronomica";

const TIPOS_RESERVA = [
  { id: "Almuerzo", descripcion: "Mediodía de 12:00 a 15:00" },
  { id: "Cena", descripcion: "Noche de 20:00 a 00:00" },
  { id: "Cena romántica", descripcion: "Mesa ambientada para 2 personas" },
  { id: "Cumpleaños / Evento", descripcion: "Festejos y mesas especiales" },
  { id: "Reunión grupal", descripcion: "Mesas amplias para compartir" },
];

const HORARIOS_MEDIODIA = ["12:00", "12:30", "13:00", "13:30", "14:00", "14:30"];
const HORARIOS_NOCHE = ["20:00", "20:30", "21:00", "21:30", "22:00", "22:30", "23:00"];

const MESAS = [
  { numero: 1, capacidad: 2, zona: "Ventanal" },
  { numero: 2, capacidad: 2, zona: "Ventanal" },
  { numero: 3, capacidad: 4, zona: "Salón principal" },
  { numero: 4, capacidad: 4, zona: "Salón principal" },
  { numero: 5, capacidad: 4, zona: "Salón principal" },
  { numero: 6, capacidad: 6, zona: "Salón principal" },
  { numero: 7, capacidad: 2, zona: "Cerca de la barra" },
  { numero: 8, capacidad: 4, zona: "Cerca de la barra" },
  { numero: 9, capacidad: 6, zona: "Patio a la leña" },
  { numero: 10, capacidad: 6, zona: "Patio a la leña" },
  { numero: 11, capacidad: 8, zona: "Patio a la leña" },
  { numero: 12, capacidad: 4, zona: "Patio a la leña" },
];

const fechaHoyISO = () => new Date().toISOString().split("T")[0];

const Reservas = () => {
  const { usuarioLogueado } = useAuth();
  const { setMesa } = usePedido();

  const [tipoReserva, setTipoReserva] = useState("Cena");
  const [fecha, setFecha] = useState(fechaHoyISO);
  const [horario, setHorario] = useState("21:00");
  const [mesaSeleccionada, setMesaSeleccionada] = useState(4);
  const [comensales, setComensales] = useState(2);
  const [nombre, setNombre] = useState(usuarioLogueado?.nombre || "");
  const [telefono, setTelefono] = useState("");
  const [errorNombre, setErrorNombre] = useState("");
  const [reservaConfirmada, setReservaConfirmada] = useState(null);

  const mesaInfo = MESAS.find((m) => m.numero === mesaSeleccionada) || MESAS[0];
  const horariosDisponibles =
    tipoReserva === "Almuerzo"
      ? HORARIOS_MEDIODIA
      : tipoReserva === "Cena" || tipoReserva === "Cena romántica"
        ? HORARIOS_NOCHE
        : [...HORARIOS_MEDIODIA, ...HORARIOS_NOCHE];

  const manejarCambioTipo = (nuevoTipo) => {
    setTipoReserva(nuevoTipo);
    if (nuevoTipo === "Almuerzo" && !HORARIOS_MEDIODIA.includes(horario)) {
      setHorario("13:00");
    } else if (
      (nuevoTipo === "Cena" || nuevoTipo === "Cena romántica") &&
      !HORARIOS_NOCHE.includes(horario)
    ) {
      setHorario("21:00");
    }
  };

  const manejarConfirmar = (e) => {
    e.preventDefault();
    if (nombre.trim().length < 2) {
      setErrorNombre("Ingresá tu nombre para registrar la reserva.");
      return;
    }
    setErrorNombre("");
    setMesa(String(mesaSeleccionada));
    setReservaConfirmada({
      tipoReserva,
      fecha,
      horario,
      mesa: mesaSeleccionada,
      zona: mesaInfo.zona,
      comensales,
      nombre: nombre.trim(),
      telefono: telefono.trim(),
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:py-12">
      <header className="space-y-2 border-b border-crimson/35 pb-6">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          <IconoBrujulaGastronomica className="h-5 w-5 text-ember-hover" />
          Para compartir y disfrutar
        </p>
        <h1 className="font-display text-3xl font-bold text-cream sm:text-4xl">Reservas</h1>
        <p className="max-w-2xl text-sm text-muted">
          Elegí el tipo de reserva, el horario disponible y la mesa numerada (Mesa 1 a Mesa 12)
          donde preferís sentarte.
        </p>
      </header>

      {reservaConfirmada && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-emerald-500/60 bg-emerald-950/45 p-6 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3.5">
            <CheckCircle2
              className="mt-0.5 h-7 w-7 shrink-0 text-emerald-400"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-white">
                ¡Reserva confirmada para {reservaConfirmada.nombre}!
              </h2>
              <p className="text-sm text-emerald-200">
                <strong>{reservaConfirmada.tipoReserva}</strong> · Fecha{" "}
                <strong>{reservaConfirmada.fecha}</strong> a las{" "}
                <strong>{reservaConfirmada.horario} hs</strong> ·{" "}
                <strong>
                  Mesa {reservaConfirmada.mesa} ({reservaConfirmada.zona})
                </strong>{" "}
                · {reservaConfirmada.comensales}{" "}
                {reservaConfirmada.comensales === 1 ? "persona" : "personas"}
              </p>
            </div>
          </div>

          <Link to="/carta" className="btn-ember shrink-0 text-sm">
            Ver la carta
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}

      <form onSubmit={manejarConfirmar} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* 1. Tipo de reserva */}
          <section className="bistro-card space-y-4">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-cream">
              <CalendarCheck className="h-5 w-5 text-ember-hover" aria-hidden="true" />
              1. Tipo de reserva
            </h2>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {TIPOS_RESERVA.map((tipo) => {
                const activo = tipoReserva === tipo.id;
                return (
                  <button
                    key={tipo.id}
                    type="button"
                    aria-pressed={activo}
                    onClick={() => manejarCambioTipo(tipo.id)}
                    className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                      activo
                        ? "border-ember bg-ember/20 text-white shadow-sm shadow-crimson/40"
                        : "border-white/10 bg-input/70 text-muted hover:border-crimson/70 hover:text-cream"
                    }`}
                  >
                    <p className="text-sm font-bold text-cream">{tipo.id}</p>
                    <p className="mt-0.5 text-xs text-muted">{tipo.descripcion}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Fecha y horarios disponibles */}
          <section className="bistro-card space-y-4">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-cream">
              <Clock className="h-5 w-5 text-ember-hover" aria-hidden="true" />
              2. Fecha y horarios disponibles
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reserva-fecha"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted"
                >
                  <Calendar className="h-3.5 w-3.5 text-ember-hover" aria-hidden="true" />
                  Fecha
                </label>
                <input
                  id="reserva-fecha"
                  type="date"
                  min={fechaHoyISO()}
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  className="bistro-input"
                />
              </div>
              <div>
                <label
                  htmlFor="reserva-comensales"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted"
                >
                  <Users className="h-3.5 w-3.5 text-ember-hover" aria-hidden="true" />
                  Personas
                </label>
                <select
                  id="reserva-comensales"
                  value={comensales}
                  onChange={(e) => setComensales(Number(e.target.value))}
                  className="bistro-input"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((cant) => (
                    <option key={cant} value={cant}>
                      {cant} {cant === 1 ? "persona" : "personas"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                Elegí un horario disponible
              </p>
              <div className="flex flex-wrap gap-2">
                {horariosDisponibles.map((hora) => {
                  const activo = horario === hora;
                  return (
                    <button
                      key={hora}
                      type="button"
                      aria-pressed={activo}
                      onClick={() => setHorario(hora)}
                      className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                        activo
                          ? "border-ember bg-ember text-white shadow-sm shadow-crimson/40"
                          : "border-white/15 bg-input text-muted hover:border-crimson hover:text-cream"
                      }`}
                    >
                      {hora} hs
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3. Numeración de mesas (Mesa 1 a Mesa 12) */}
          <section className="bistro-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold text-cream">
                <MapPin className="h-5 w-5 text-ember-hover" aria-hidden="true" />
                3. Elegí tu mesa (Mesa 1 a Mesa 12)
              </h2>
              <span className="rounded-full border border-crimson/60 bg-crimson/20 px-3 py-1 text-xs font-semibold text-red-200">
                Seleccionada: Mesa {mesaSeleccionada}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {MESAS.map((mesa) => {
                const activa = mesaSeleccionada === mesa.numero;
                return (
                  <button
                    key={mesa.numero}
                    type="button"
                    aria-pressed={activa}
                    onClick={() => setMesaSeleccionada(mesa.numero)}
                    className={`flex flex-col items-center justify-center gap-1 rounded-xl border p-3.5 text-center transition cursor-pointer ${
                      activa
                        ? "border-ember-hover bg-ember text-white shadow-md shadow-crimson/50"
                        : "border-crimson/35 bg-espresso/85 text-cream hover:border-ember-hover/70 hover:bg-crimson/15"
                    }`}
                  >
                    <span className="font-display text-lg font-bold">Mesa {mesa.numero}</span>
                    <span className={`text-[11px] ${activa ? "text-red-100" : "text-muted"}`}>
                      {mesa.capacidad} pers. · {mesa.zona}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Resumen y confirmación */}
        <aside className="lg:col-span-5">
          <div className="bistro-card sticky top-24 space-y-5">
            <h2 className="font-display text-xl font-bold text-cream">Resumen de tu reserva</h2>

            <dl className="space-y-2.5 rounded-xl border border-crimson/40 bg-espresso/85 p-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Tipo</dt>
                <dd className="font-semibold text-cream">{tipoReserva}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Fecha</dt>
                <dd className="font-semibold text-cream">{fecha}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Horario</dt>
                <dd className="font-semibold text-ember-hover">{horario} hs</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Ubicación en salón</dt>
                <dd className="font-semibold text-ember-hover">
                  Mesa {mesaSeleccionada} · {mesaInfo.zona}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Comensales</dt>
                <dd className="font-semibold text-cream">{comensales}</dd>
              </div>
            </dl>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="reserva-nombre"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
                >
                  Nombre y apellido*
                </label>
                <input
                  id="reserva-nombre"
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej: Facundo Vallejo"
                  className="bistro-input"
                />
                {errorNombre && <p className="mt-1 text-xs text-rose-400">{errorNombre}</p>}
              </div>

              <div>
                <label
                  htmlFor="reserva-telefono"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
                >
                  Teléfono (opcional)
                </label>
                <input
                  id="reserva-telefono"
                  type="tel"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  placeholder="+54 381 ..."
                  className="bistro-input"
                />
              </div>
            </div>

            <button type="submit" className="btn-ember w-full cursor-pointer">
              <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              Confirmar reserva (Mesa {mesaSeleccionada})
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
};

export default Reservas;
