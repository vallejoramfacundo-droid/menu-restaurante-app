import { Link, NavLink } from "react-router-dom";

export default function Navbar() {
  const linkClass = ({ isActive }) =>
    `px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
      isActive
        ? "bg-amber-500/20 text-amber-300"
        : "text-stone-300 hover:text-amber-200 hover:bg-stone-800"
    }`;

  return (
    <nav className="sticky top-0 z-30 bg-stone-950/95 backdrop-blur border-b border-stone-800 text-amber-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:bg-amber-500/25 transition-colors"
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
              <path d="M7 2v20" />
              <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
            </svg>
          </span>
          <div className="leading-tight">
            <span className="block font-bold text-base tracking-wide text-amber-50">
              Menú Restaurante
            </span>
            <span className="block text-[11px] uppercase tracking-widest text-amber-400/80">
              Brasas &amp; Cocina
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <NavLink to="/" end className={linkClass}>
            Carta
          </NavLink>
          <NavLink to="/admin/login" className={linkClass}>
            Admin
          </NavLink>
        </div>
      </div>
    </nav>
  );
}
