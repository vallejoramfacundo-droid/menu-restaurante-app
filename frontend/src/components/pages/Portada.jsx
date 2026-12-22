import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Titulo3D from "../common/Titulo3D";
import { FALLBACK_PLATO } from "../../helpers/formato";

const DIAPOSITIVAS = [
  "https://www.themealdb.com/images/media/meals/pkopc31683207947.jpg",
  "https://www.themealdb.com/images/media/meals/dk70uv1784670127.jpg",
  "https://www.themealdb.com/images/media/meals/ustsqw1468250014.jpg",
  "https://www.themealdb.com/images/media/meals/tytyxu1515363282.jpg",
  "https://www.themealdb.com/images/media/meals/wvqpwt1468339226.jpg",
  "https://www.themealdb.com/images/media/meals/bc8v651619789840.jpg",
  "https://www.themealdb.com/images/media/meals/xrysxr1483568462.jpg",
  "https://www.thecocktaildb.com/images/media/drink/07iep51598719977.jpg",
];

const INTERVALO_MS = 3500;

const Portada = () => {
  const [indice, setIndice] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndice((prev) => (prev + 1) % DIAPOSITIVAS.length);
    }, INTERVALO_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      aria-label="Portada Para compartir y disfrutar"
      className="relative flex min-h-[calc(100vh-65px)] w-full items-center justify-center overflow-hidden bg-espresso"
    >
      {/* Carrusel único a pantalla completa con desplazamiento horizontal suave */}
      <div
        aria-hidden="true"
        className="absolute inset-0 flex h-full w-full transition-transform duration-1000 ease-in-out"
        style={{ transform: `translate3d(-${indice * 100}%, 0, 0)` }}
      >
        {DIAPOSITIVAS.map((src, idx) => (
          <div key={src} className="h-full w-full shrink-0">
            <img
              src={src}
              alt=""
              loading={idx === 0 ? "eager" : "lazy"}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = FALLBACK_PLATO;
              }}
              className="h-full w-full object-cover object-center"
            />
          </div>
        ))}
      </div>

      {/* Oscurecido suave para garantizar legibilidad del título */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-black/70"
      />

      {/* Contenido centrado sobre el carrusel */}
      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center gap-8 px-6 text-center">
        <Titulo3D tamano="xl" centrado />

        <Link
          to="/carta"
          className="btn-ember px-9 py-3.5 text-base shadow-xl shadow-black/60"
        >
          Siguiente
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>

      {/* Indicadores discretos de diapositiva */}
      <div
        role="tablist"
        aria-label="Diapositivas de portada"
        className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2"
      >
        {DIAPOSITIVAS.map((src, idx) => {
          const activa = idx === indice;
          return (
            <button
              key={src}
              type="button"
              role="tab"
              aria-selected={activa}
              aria-label={`Ver imagen ${idx + 1}`}
              onClick={() => setIndice(idx)}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                activa ? "w-7 bg-ember-hover" : "w-2 bg-white/45 hover:bg-white/75"
              }`}
            />
          );
        })}
      </div>
    </section>
  );
};

export default Portada;
