import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  CalendarCheck,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { usePedido } from "../../context/PedidoContext";
import IconoBrujulaGastronomica from "./IconoBrujulaGastronomica";

const claseEnlace = ({ isActive }) =>
  `inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition ${
    isActive
      ? "border-crimson/70 bg-crimson/25 text-cream"
      : "border-transparent text-muted hover:bg-white/5 hover:text-cream"
  }`;

const Navbar = () => {
  const { usuarioLogueado, esAdmin, logout } = useAuth();
  const { totalUnidades } = usePedido();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const esPortada = pathname === "/";
  const [menuAbierto, setMenuAbierto] = useState(false);

  const cerrarMenu = () => setMenuAbierto(false);

  const manejarLogout = async () => {
    cerrarMenu();
    await logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-crimson/45 bg-espresso/95 backdrop-blur-md">
      <nav
        aria-label="Navegación principal"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3"
      >
        <Link
          to="/"
          onClick={cerrarMenu}
          className="inline-flex items-center gap-2.5 text-cream transition hover:opacity-90"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-crimson/60 bg-espresso text-ember-hover shadow-sm shadow-black/70">
            <IconoBrujulaGastronomica className="h-7 w-7" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight sm:text-xl">
            Para compartir <span className="text-gold">y</span> disfrutar
          </span>
        </Link>

        {!esPortada && (
          <>
            <div className="hidden items-center gap-1 md:flex">
              <NavLink to="/" end className={claseEnlace}>
                Inicio
              </NavLink>
          <NavLink to="/carta" className={claseEnlace}>
            Carta
          </NavLink>
          <NavLink to="/reservas" className={claseEnlace}>
            <CalendarCheck className="h-4 w-4" aria-hidden="true" />
            <span>Reservas</span>
          </NavLink>

          {!esAdmin && (
            <NavLink to="/pedidos" className={claseEnlace}>
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>Mi pedido</span>
              {totalUnidades > 0 && (
                <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ember px-1.5 text-xs font-bold text-white">
                  {totalUnidades}
                </span>
              )}
            </NavLink>
          )}

          {esAdmin && (
            <NavLink to="/administrador" className={claseEnlace}>
              <ShieldCheck className="h-4 w-4 text-gold" aria-hidden="true" />
              <span>Panel Admin</span>
            </NavLink>
          )}

          <NavLink to="/contacto" className={claseEnlace}>
            Contacto
          </NavLink>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {usuarioLogueado ? (
            <>
              <Link
                to={esAdmin ? "/administrador" : "/cuenta"}
                className="inline-flex items-center gap-2 rounded-lg border border-crimson/40 bg-card px-3 py-1.5 text-xs text-cream transition hover:border-ember-hover/70"
              >
                <User className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                <span className="max-w-36 truncate font-medium">
                  {usuarioLogueado.nombre}
                </span>
                <span className="rounded-full border border-crimson/60 bg-crimson/25 px-2 py-0.5 text-[10px] font-semibold uppercase text-red-200">
                  {esAdmin ? "Admin" : "Cliente"}
                </span>
              </Link>
              <button
                type="button"
                onClick={manejarLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-crimson/40 px-3 py-2 text-xs font-semibold text-muted transition hover:border-ember-hover hover:bg-crimson/20 hover:text-cream cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Salir
              </button>
            </>
          ) : (
            <Link to="/login" className="btn-ember px-4 py-2 text-sm">
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Iniciar sesión
            </Link>
          )}
        </div>

            <button
              type="button"
              onClick={() => setMenuAbierto((prev) => !prev)}
              aria-expanded={menuAbierto}
              aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-crimson/45 text-cream transition hover:border-ember-hover md:hidden cursor-pointer"
            >
              {menuAbierto ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </>
        )}
      </nav>

      {!esPortada && menuAbierto && (
        <div className="border-t border-crimson/40 bg-card px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            <NavLink to="/" end onClick={cerrarMenu} className={claseEnlace}>
              Inicio
            </NavLink>
            <NavLink to="/carta" onClick={cerrarMenu} className={claseEnlace}>
              Carta
            </NavLink>
            <NavLink to="/reservas" onClick={cerrarMenu} className={claseEnlace}>
              <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              <span>Reservas</span>
            </NavLink>

            {!esAdmin && (
              <NavLink to="/pedidos" onClick={cerrarMenu} className={claseEnlace}>
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>Mi pedido</span>
                {totalUnidades > 0 && (
                  <span className="ml-1 rounded-full bg-ember px-2 py-0.5 text-xs font-bold text-white">
                    {totalUnidades}
                  </span>
                )}
              </NavLink>
            )}

            {esAdmin && (
              <NavLink
                to="/administrador"
                onClick={cerrarMenu}
                className={claseEnlace}
              >
                <ShieldCheck className="h-4 w-4 text-gold" aria-hidden="true" />
                <span>Panel Admin</span>
              </NavLink>
            )}

            <NavLink to="/contacto" onClick={cerrarMenu} className={claseEnlace}>
              Contacto
            </NavLink>

            <div className="mt-3 border-t border-white/10 pt-3">
              {usuarioLogueado ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-cream">
                    <User className="h-4 w-4 text-gold" aria-hidden="true" />
                    <span className="font-medium">{usuarioLogueado.nombre}</span>
                    <span className="rounded-full border border-crimson/60 bg-crimson/25 px-2 py-0.5 text-[10px] font-semibold uppercase text-red-200">
                      {esAdmin ? "Admin" : "Cliente"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={manejarLogout}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-crimson/40 px-3 py-1.5 text-xs font-semibold text-muted hover:border-ember-hover hover:bg-crimson/20 hover:text-cream cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    Salir
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={cerrarMenu}
                  className="btn-ember w-full text-sm"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Iniciar sesión
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
