import { Link } from "react-router-dom";
import { MapPin, Phone } from "lucide-react";
import IconoBrujulaGastronomica from "./IconoBrujulaGastronomica";

const Footer = () => (
  <footer className="relative z-10 mt-auto border-t border-crimson/40 bg-card/90 backdrop-blur-xs">
    <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-8 sm:flex-row sm:items-center">
      <Link to="/" className="inline-flex items-center gap-2.5 text-cream">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-crimson/60 bg-espresso text-ember-hover shadow-sm shadow-black/70">
          <IconoBrujulaGastronomica className="h-7 w-7" />
        </span>
        <span className="font-display text-xl font-bold">
          Para compartir <span className="text-gold">y</span> disfrutar
        </span>
      </Link>

      <div className="flex flex-col gap-3 text-sm text-cream sm:flex-row sm:items-center sm:gap-8">
        <p className="inline-flex items-center gap-2">
          <MapPin className="h-4 w-4 shrink-0 text-ember-hover" aria-hidden="true" />
          <span>Av. Aconquija 1450, Yerba Buena, Tucumán</span>
        </p>
        <a
          href="tel:+543815550194"
          className="inline-flex items-center gap-2 transition hover:text-ember-hover"
        >
          <Phone className="h-4 w-4 shrink-0 text-ember-hover" aria-hidden="true" />
          <span>+54 381 555-0194</span>
        </a>
      </div>
    </div>
  </footer>
);

export default Footer;
