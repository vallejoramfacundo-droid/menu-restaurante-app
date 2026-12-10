const formateadorARS = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0
});

export function formatearPrecioARS(valor) {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return "$ 0";
  return formateadorARS.format(numero);
}
