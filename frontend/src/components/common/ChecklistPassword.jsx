import { CheckCircle2, Circle } from "lucide-react";

const REGLAS_PASSWORD = [
  {
    id: "longitud",
    etiqueta: "Entre 8 y 18 caracteres",
    validar: (valor) => valor.length >= 8 && valor.length <= 18,
  },
  {
    id: "minuscula",
    etiqueta: "Al menos una letra minúscula",
    validar: (valor) => /[a-z]/.test(valor),
  },
  {
    id: "mayuscula",
    etiqueta: "Al menos una letra mayúscula",
    validar: (valor) => /[A-Z]/.test(valor),
  },
  {
    id: "numero",
    etiqueta: "Al menos un número",
    validar: (valor) => /\d/.test(valor),
  },
  {
    id: "simbolo",
    etiqueta: "Al menos un símbolo o carácter especial",
    validar: (valor) => /[\W_]/.test(valor),
  },
];

const ChecklistPassword = ({ password = "" }) => {
  const valor = typeof password === "string" ? password : "";

  return (
    <ul
      aria-label="Requisitos de la contraseña"
      className="mt-2.5 space-y-1.5 rounded-lg border border-white/10 bg-white/5 p-3 text-xs"
    >
      {REGLAS_PASSWORD.map(({ id, etiqueta, validar }) => {
        const cumplido = validar(valor);
        const Icono = cumplido ? CheckCircle2 : Circle;

        return (
          <li
            key={id}
            className={`flex items-center gap-2 transition-colors ${
              cumplido ? "text-emerald-400" : "text-muted"
            }`}
          >
            <Icono className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{etiqueta}</span>
          </li>
        );
      })}
    </ul>
  );
};

export default ChecklistPassword;
