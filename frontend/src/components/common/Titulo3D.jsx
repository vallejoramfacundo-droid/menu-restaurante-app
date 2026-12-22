import IconoBrujulaGastronomica from "./IconoBrujulaGastronomica";

const Titulo3D = ({ tamano = "lg", centrado = false }) => {
  const clasesTexto =
    tamano === "xl"
      ? "text-4xl sm:text-5xl md:text-6xl"
      : "text-3xl sm:text-4xl md:text-5xl";

  const clasesMedallon =
    tamano === "xl" ? "h-16 w-16 sm:h-20 sm:w-20" : "h-12 w-12 sm:h-14 sm:w-14";

  const clasesIcono =
    tamano === "xl" ? "h-11 w-11 sm:h-13 sm:w-13" : "h-8 w-8 sm:h-9 sm:w-9";

  return (
    <div
      className={`flex flex-wrap items-center gap-4 ${
        centrado ? "justify-center text-center" : "justify-start"
      }`}
    >
      <span
        className={`flex ${clasesMedallon} shrink-0 items-center justify-center rounded-full border-2 border-crimson bg-espresso text-ember-hover shadow-lg shadow-crimson/40`}
      >
        <IconoBrujulaGastronomica className={clasesIcono} />
      </span>

      <h1 className={`titulo-3d font-bold leading-tight ${clasesTexto}`}>
        Para compartir <span className="titulo-3d-acento">y</span> disfrutar
      </h1>
    </div>
  );
};

export default Titulo3D;
