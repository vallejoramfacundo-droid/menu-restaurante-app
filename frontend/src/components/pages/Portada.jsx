import { Link } from "react-router-dom";
import { ArrowRight, ChefHat, Flame, Sparkles } from "lucide-react";
import Titulo3D from "../common/Titulo3D";
import { EscenaChefFotografica } from "../common/FondoChefCinematico";

const Portada = () => (
  <section className="relative mx-auto flex max-w-5xl flex-col items-center px-4 py-10 sm:py-14">
    {/* Fondo oscuro cinematográfico a pantalla completa con /chef-cocinando.mp4 o /chef-hero.jpg + Ken Burns + fuego */}
    <EscenaChefFotografica pantallaCompleta />

    <div className="bistro-card relative z-10 w-full overflow-hidden border-crimson/60 bg-espresso/72 p-6 text-center backdrop-blur-xs sm:p-10 md:p-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-56 w-96 -translate-x-1/2 rounded-full bg-ember/20 blur-3xl"
      />

      <div className="relative z-10 flex flex-col items-center gap-7">
        <div className="space-y-3">
          <p className="inline-flex items-center gap-2 rounded-full border border-crimson/60 bg-crimson/20 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-red-200">
            <Sparkles className="h-3.5 w-3.5 text-ember-hover" aria-hidden="true" />
            Restaurante &amp; Cocina de Autor
          </p>

          <Titulo3D tamano="xl" centrado />
        </div>

        {/* Fotografía real del chef cocinando con llamas vivas, chispas, vapor y Ken Burns suave */}
        <EscenaChefFotografica />

        <div className="max-w-2xl space-y-3 rounded-2xl border border-crimson/40 bg-card/85 p-5 sm:p-6">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-ember-hover">
            <ChefHat className="h-4 w-4" aria-hidden="true" />
            Nuestro Chef en Cocina
          </p>
          <h2 className="font-display text-2xl font-bold text-cream">
            Fuego vivo, sabores del mundo y cocina casera al momento
          </h2>
          <p className="text-sm leading-relaxed text-muted sm:text-base">
            Nuestro equipo prepara cada plato al instante combinando brasas a la leña,
            especialidades picantes internacionales, ensaladas frescas de estación, pastas
            artesanales, postres caseros y bebidas naturales para compartir en la mesa.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs text-red-200">
            <span className="inline-flex items-center gap-1 rounded-full border border-crimson/60 bg-crimson/20 px-3 py-1">
              <Flame className="h-3.5 w-3.5 text-ember-hover" aria-hidden="true" />
              Cocción al momento
            </span>
            <span className="rounded-full border border-crimson/60 bg-crimson/20 px-3 py-1">
              Carta organizada por sección
            </span>
            <span className="rounded-full border border-crimson/60 bg-crimson/20 px-3 py-1">
              Pago rápido con QR Mercado Pago
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center pt-1">
          <Link
            to="/carta"
            className="btn-ember px-8 py-3.5 text-base shadow-lg shadow-crimson/50"
          >
            Siguiente
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  </section>
);

export default Portada;
