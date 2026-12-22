import { Link } from "react-router-dom";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import IconoBrujulaGastronomica from "./IconoBrujulaGastronomica";

const Footer = () => {
  const { esAdmin, usuarioLogueado } = useAuth();

  return (
    <footer className="mt-auto border-t border-crimson/40 bg-card/90">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-10 md:grid-cols-3">
        <div className="space-y-3">
          <Link to="/" className="inline-flex items-center gap-2.5 text-cream">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-crimson/60 bg-espresso text-ember-hover shadow-sm shadow-black/70">
              <IconoBrujulaGastronomica className="h-7 w-7" />
            </span>
            <span className="font-display text-xl font-bold">
              Para compartir <span className="text-gold">y</span> disfrutar
            </span>
          </Link>
          <p className="text-sm leading-relaxed text-muted">
            Cocina a la leña, pastas caseras y productos de estación. Reservá tu mesa o armá tu
            pedido directamente desde nuestra carta digital.
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Navegación
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>
              <Link to="/" className="transition hover:text-cream">
                Nuestra carta
              </Link>
            </li>
            {!esAdmin && (
              <li>
                <Link to="/pedidos" className="transition hover:text-cream">
                  Mi pedido
                </Link>
              </li>
            )}
            <li>
              <Link to="/nosotros" className="transition hover:text-cream">
                Nosotros
              </Link>
            </li>
            <li>
              <Link to="/contacto" className="transition hover:text-cream">
                Contacto
              </Link>
            </li>
            {esAdmin ? (
              <li>
                <Link to="/administrador" className="transition hover:text-gold">
                  Panel de administración
                </Link>
              </li>
            ) : usuarioLogueado ? (
              <li>
                <Link to="/cuenta" className="transition hover:text-gold">
                  Mi cuenta
                </Link>
              </li>
            ) : (
              <li>
                <Link to="/login" className="transition hover:text-gold">
                  Iniciar sesión
                </Link>
              </li>
            )}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Horarios y contacto
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm text-muted">
            <li className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span>Mar a Dom · 12:00 a 15:30 y 20:00 a 00:30</span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span>Av. Aconquija 1450, Yerba Buena, Tucumán</span>
            </li>
            <li className="flex items-start gap-2">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span>+54 381 555-0194</span>
            </li>
            <li className="flex items-start gap-2">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span>contacto@paracompartirydisfrutar.com</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-muted">
        © {new Date().getFullYear()} Para compartir y disfrutar · Todos los derechos reservados.
      </div>
    </footer>
  );
};

export default Footer;
