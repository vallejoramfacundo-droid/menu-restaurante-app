import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="bg-stone-900 text-amber-50 px-6 py-4 flex items-center justify-between">
      <Link to="/" className="font-bold text-lg tracking-wide">Menú Restaurante</Link>
      <div className="flex gap-4 text-sm">
        <Link to="/" className="hover:text-amber-300">Carta</Link>
        <Link to="/admin/login" className="hover:text-amber-300">Admin</Link>
      </div>
    </nav>
  );
}
