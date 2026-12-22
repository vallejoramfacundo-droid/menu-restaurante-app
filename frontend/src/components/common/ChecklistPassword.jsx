import { CheckCircle2, Circle } from "lucide-react";

const ChecklistPassword = ({ password = "" }) => {
  const valor = typeof password === "string" ? password : "";
  const cumplido = valor.length >= 4 && valor.length <= 60;
  const Icono = cumplido ? CheckCircle2 : Circle;

  return (
    <div
      aria-label="Requisito de la contraseña"
      className="mt-2 flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs"
    >
      <Icono
        className={`h-3.5 w-3.5 shrink-0 transition-colors ${
          cumplido ? "text-emerald-400" : "text-muted"
        }`}
        aria-hidden="true"
      />
      <span className={cumplido ? "text-emerald-400" : "text-muted"}>
        Mínimo 4 caracteres (podés elegir la contraseña que quieras)
      </span>
    </div>
  );
};

export default ChecklistPassword;
