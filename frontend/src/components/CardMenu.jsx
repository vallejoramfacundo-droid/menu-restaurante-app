export default function CardMenu({ plato }) {
  return (
    <article className="border border-stone-200 rounded-lg p-4 bg-white shadow-sm">
      <h3 className="font-semibold text-stone-900">{plato.nombre}</h3>
      <p className="text-sm text-stone-600 mt-1">{plato.descripcion}</p>
      <p className="font-bold text-amber-700 mt-3">\</p>
    </article>
  );
}
