import { Link } from "react-router-dom";
import { Award, ChefHat, Flame, Leaf, UtensilsCrossed } from "lucide-react";
import IconoBrujulaGastronomica from "../common/IconoBrujulaGastronomica";

const PILARES = [
  {
    icono: Flame,
    titulo: "Brasas a la leña",
    descripcion:
      "Trabajamos con quebracho blanco y cocción lenta para lograr sabores ahumados auténticos y el punto exacto en cada corte.",
  },
  {
    icono: Leaf,
    titulo: "Producto de estación",
    descripcion:
      "Seleccionamos vegetales frescos de productores locales, harinas molidas a piedra y opciones vegetarianas, veganas y Sin TACC.",
  },
  {
    icono: ChefHat,
    titulo: "Cocina artesanal",
    descripcion:
      "Nuestras pastas, salsas, empanadas y postres se preparan a diario en cocina propia, respetando recetas familiares con mirada moderna.",
  },
  {
    icono: Award,
    titulo: "Hospitalidad en mesa",
    descripcion:
      "Combinamos la calidez de un bistró clásico con una carta digital ágil para que elijas, filtres y pidas sin esperas.",
  },
];

const Nosotros = () => (
  <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:py-14">
    <section className="bistro-card relative overflow-hidden p-8 sm:p-12">
      <div className="max-w-3xl space-y-4">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          <IconoBrujulaGastronomica className="h-5 w-5 shrink-0 text-ember-hover" />
          Nuestra historia
        </p>
        <h1 className="font-display text-3xl font-bold text-cream sm:text-5xl">
          El fuego lento como punto de encuentro
        </h1>
        <p className="text-base leading-relaxed text-muted">
          <strong className="text-cream">Para compartir y disfrutar</strong> nació con la idea de unir lo
          mejor de la parrilla argentina y la cocina de bistró en un espacio cercano. Cada plato de
          nuestra carta está pensado para compartir: desde empanadas cortadas a cuchillo y cortes a
          la leña hasta pastas caseras, ensaladas tibias y postres clásicos.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link to="/" className="btn-ember">
            <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
            Explorar la carta
          </Link>
          <Link to="/contacto" className="btn-outline-warm">
            Contactanos
          </Link>
        </div>
      </div>
    </section>

    <section aria-label="Nuestros pilares" className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-cream sm:text-3xl">
          Lo que define nuestra cocina
        </h2>
        <p className="mt-1 text-sm text-muted">
          Cuatro principios presentes en cada servicio, del fuego a tu mesa.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PILARES.map(({ icono: Icono, titulo, descripcion }) => (
          <article key={titulo} className="bistro-card flex flex-col gap-3 p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-crimson/55 bg-crimson/25 text-ember-hover">
              <Icono className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="font-display text-xl font-bold text-cream">{titulo}</h3>
            <p className="text-sm leading-relaxed text-muted">{descripcion}</p>
          </article>
        ))}
      </div>
    </section>

    <section className="bistro-card grid grid-cols-1 gap-6 p-8 sm:grid-cols-3">
      <div className="text-center">
        <p className="font-display text-3xl font-bold text-gold">+14</p>
        <p className="mt-1 text-xs uppercase tracking-wider text-muted">
          Platos artesanales en carta
        </p>
      </div>
      <div className="text-center">
        <p className="font-display text-3xl font-bold text-gold">100%</p>
        <p className="mt-1 text-xs uppercase tracking-wider text-muted">
          Elaboración diaria en cocina propia
        </p>
      </div>
      <div className="text-center">
        <p className="font-display text-3xl font-bold text-gold">50</p>
        <p className="mt-1 text-xs uppercase tracking-wider text-muted">
          Mesas con pedido digital al instante
        </p>
      </div>
    </section>
  </div>
);

export default Nosotros;
