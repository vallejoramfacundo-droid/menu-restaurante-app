import { useForm } from "react-hook-form";

export default function FormularioMenu() {
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = (data) => {
    console.log("Datos del plato:", data);
  };

  return (
    <main className="max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Formulario de Menú</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Nombre</label>
          <input
            {...register("nombre", { required: "El nombre es obligatorio" })}
            className="w-full border rounded px-3 py-2"
          />
          {errors.nombre && <p className="text-red-600 text-xs mt-1">{errors.nombre.message}</p>}
        </div>
        <button type="submit" className="bg-stone-900 text-white px-4 py-2 rounded">
          Guardar
        </button>
      </form>
    </main>
  );
}
