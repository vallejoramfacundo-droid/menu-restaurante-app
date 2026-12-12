import { ShieldCheck, UserRound } from "lucide-react";

const AccesoDemo = ({ deshabilitado, onIngresar }) => (
  <section aria-labelledby="acceso-demo-titulo" className="mt-6 border-t border-white/10 pt-5">
    <h2 id="acceso-demo-titulo" className="text-center text-xs font-semibold uppercase tracking-wider text-muted">
      Acceso rápido de demostración
    </h2>
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      <button type="button" disabled={deshabilitado} onClick={() => onIngresar("admin")} className="btn-outline-warm w-full">
        <ShieldCheck className="h-4 w-4 text-gold" aria-hidden="true" /> Ingresar como Admin demo
      </button>
      <button type="button" disabled={deshabilitado} onClick={() => onIngresar("cliente")} className="btn-ember w-full">
        <UserRound className="h-4 w-4" aria-hidden="true" /> Ingresar como Cliente demo
      </button>
    </div>
    <p className="mt-3 rounded-lg bg-white/5 p-3 text-center text-xs text-muted">
      Es una sesión ficticia guardada solo en este navegador para recorrer las pantallas de cada rol. Crear pedidos, pagar o
      modificar la carta requiere el backend y una cuenta real.
    </p>
  </section>
);

export default AccesoDemo;
