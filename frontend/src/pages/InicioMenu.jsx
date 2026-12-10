import CardMenu from "../components/CardMenu";

const EJEMPLOS = [
  { _id: "1", nombre: "Milanesa a la napolitana", descripcion: "Con papas fritas, jamón, salsa y muzza.", precio: 8500 }
];

export default function InicioMenu() {
  return (
    <main className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Nuestra Carta</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {EJEMPLOS.map((plato) => <CardMenu key={plato._id} plato={plato} />)}
      </div>
    </main>
  );
}
