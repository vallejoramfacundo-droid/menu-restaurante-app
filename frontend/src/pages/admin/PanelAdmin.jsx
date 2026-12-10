import { Link } from "react-router-dom";

export default function PanelAdmin() {
  return (
    <main className="max-w-5xl mx-auto p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Panel Administrador</h1>
        <Link to="/admin/menus/crear" className="bg-amber-600 text-white px-4 py-2 rounded text-sm">
          Nuevo plato
        </Link>
      </div>
      <p className="text-sm text-stone-600">Listado de platos (T05).</p>
    </main>
  );
}
