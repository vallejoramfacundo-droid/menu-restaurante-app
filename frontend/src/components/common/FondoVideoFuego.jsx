import { useState } from "react";

const FondoVideoFuego = () => {
  const [videoListo, setVideoListo] = useState(false);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0a0a0a]"
    >
      {/* Fallback oscuro sutil cuando /fuego.mp4 aún no fue subido a public/ */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 100%, rgba(153, 27, 27, 0.28) 0%, rgba(10, 10, 10, 0.96) 65%, #0a0a0a 100%)",
        }}
      />

      {/* Video de llamas reales en bucle a pantalla completa */}
      <video
        src="/fuego.mp4"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        onCanPlay={() => setVideoListo(true)}
        onError={() => setVideoListo(false)}
        className={`absolute inset-0 h-full w-full object-cover mix-blend-screen transition-opacity duration-700 ${
          videoListo ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Overlay oscuro para preservar contraste de textos, filtros y tarjetas */}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: "rgba(10, 10, 10, 0.65)" }}
      />
    </div>
  );
};

export default FondoVideoFuego;
