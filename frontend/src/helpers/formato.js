export const FALLBACK_PLATO =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80&auto=format&fit=crop";

export const formatoMoneda = (valor) =>
  `$${Number(valor || 0).toLocaleString("es-AR", { maximumFractionDigits: 0 })}`;

export const formatoFecha = (iso) =>
  new Date(iso).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" });

export const SWAL_BISTRO = {
  background: "#1f1a17",
  color: "#faf6f0",
  confirmButtonColor: "#d95d39",
  cancelButtonColor: "#443a33",
};
