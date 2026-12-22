import { useEffect, useRef, useState } from "react";

const FondoVideoFuego = () => {
  const videoRef = useRef(null);
  const [falloVideo, setFalloVideo] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || falloVideo) return;
    video.muted = true;
    const promesa = video.play();
    if (promesa && typeof promesa.catch === "function") {
      promesa.catch(() => {
        // Si el navegador restringe autoplay, mantiene el primer frame o fallback oscuro
      });
    }
  }, [falloVideo]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0a0a0a]"
    >
      {/* Fallback visual oscuro con brillo rojizo suave si falla la carga del video */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 95%, rgba(185, 28, 28, 0.35) 0%, rgba(10, 10, 10, 0.96) 65%, #0a0a0a 100%)",
        }}
      />

      {!falloVideo && (
        <video
          ref={videoRef}
          src="/fuego.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          onError={() => setFalloVideo(true)}
          className="absolute inset-0 h-full w-full object-cover opacity-90 mix-blend-screen"
        />
      )}

      {/* Overlay oscuro suave para que el fuego se vea vivo sin perder contraste */}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: "rgba(10, 10, 10, 0.48)" }}
      />
    </div>
  );
};

export default FondoVideoFuego;
