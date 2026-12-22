import { Link } from "react-router-dom";
import { CookingPot, UtensilsCrossed } from "lucide-react";

const Error404 = () => (
  <section className="mx-auto flex max-w-lg flex-col items-center px-4 py-16 text-center sm:py-24">
    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-ember/15 text-ember">
      <CookingPot className="h-10 w-10" />
    </div>
    <p className="font-display text-7xl font-bold text-gold sm:text-8xl">404</p>
    <h1 className="font-display mt-4 text-2xl font-bold text-cream sm:text-3xl">Este plato no está en la carta</h1>
    <p className="mt-3 text-muted">
      La página que buscás se quedó sin servir: puede que el enlace esté roto o que la dirección haya cambiado.
    </p>
    <Link to="/carta" className="btn-ember mt-8">
      <UtensilsCrossed className="h-4 w-4" /> Volver a la carta
    </Link>
  </section>
);

export default Error404;
