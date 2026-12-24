import { CheckCircle2, Circle } from "lucide-react";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "../../helpers/validaciones";

const ChecklistPassword = ({ password = "" }) => {
  const valor = typeof password === "string" ? password.trim() : "";
  const cumplido =
    valor.length >= PASSWORD_MIN_LENGTH && valor.length <= PASSWORD_MAX_LENGTH;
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
        Mínimo {PASSWORD_MIN_LENGTH} caracteres (sin símbolos obligatorios; se omiten espacios al inicio/final)
      </span>
    </div>
  );
};

export default ChecklistPassword;
