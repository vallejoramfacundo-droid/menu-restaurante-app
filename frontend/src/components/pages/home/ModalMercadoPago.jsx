import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Minus,
  Plus,
  QrCode,
  ShieldCheck,
  X,
} from "lucide-react";
import { FALLBACK_PLATO, formatoMoneda } from "../../../helpers/formato";

const PATRON_QR = [
  "111111101010101111111",
  "100000100110001000001",
  "101110101001101011101",
  "101110100101001011101",
  "101110101110101011101",
  "100000100010001000001",
  "111111101010101111111",
  "000000001101000000000",
  "101101110010110101101",
  "010010011001001010010",
  "110111000000001101110",
  "001001000000000110001",
  "101100100000001011011",
  "000000001011000100100",
  "111111100100101011010",
  "100000101011000100101",
  "101110100110111011011",
  "101110101001001000100",
  "101110101110101110111",
  "100000100010010010001",
  "111111101101101101101",
];

const CodigoQRMercadoPago = () => (
  <div className="relative mx-auto flex h-48 w-48 items-center justify-center rounded-2xl border-4 border-[#009ee3] bg-white p-3 shadow-lg shadow-[#009ee3]/25">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 21 21"
      shapeRendering="crispEdges"
      role="img"
      aria-label="Código QR de Mercado Pago"
      className="h-full w-full"
    >
      <rect width="21" height="21" fill="#ffffff" />
      {PATRON_QR.map((fila, y) =>
        fila.split("").map((celda, x) =>
          celda === "1" ? (
            <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#0f172a" />
          ) : null,
        ),
      )}
    </svg>

    <div className="absolute flex h-10 w-10 items-center justify-center rounded-xl border-2 border-white bg-[#009ee3] text-xs font-extrabold tracking-tight text-white shadow-md">
      MP
    </div>
  </div>
);

const ModalMercadoPago = ({ menu, mesaInicial = "", onCerrar, onConfirmarPago }) => {
  const [cantidad, setCantidad] = useState(1);
  const [mesa, setMesa] = useState(mesaInicial ? String(mesaInicial) : "1");

  const codigoReferencia = useMemo(() => {
    const base = (menu?.nombre || "PLATO")
      .replace(/[^a-zA-Z0-9]/g, "")
      .toUpperCase()
      .slice(0, 4)
      .padEnd(4, "X");
    return `MP-${base}-${String(menu?.precio || 0).slice(-3).padStart(3, "0")}`;
  }, [menu]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onCerrar();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onCerrar]);

  const total = Number(menu?.precio || 0) * cantidad;

  useEffect(() => {
    const manejarMensaje = (event) => {
      if (event.data?.tipo === "MP_PAGO_OK" && menu) {
        onConfirmarPago({ menu, cantidad, total, mesa });
      }
    };
    window.addEventListener("message", manejarMensaje);
    return () => window.removeEventListener("message", manejarMensaje);
  }, [menu, cantidad, total, mesa, onConfirmarPago]);

  if (!menu) return null;

  const abrirVentanaExterna = () => {
    const popup = window.open("", "MercadoPagoCheckout", "width=460,height=640,resizable=yes");
    if (!popup) return;
    popup.document.write(`<!doctype html>
      <html lang="es">
        <head>
          <meta charset="UTF-8" />
          <title>Mercado Pago · Para compartir y disfrutar</title>
          <style>
            body { margin: 0; font-family: Inter, system-ui, sans-serif; background: #09090b; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 20px; box-sizing: border-box; }
            .card { width: 100%; max-width: 390px; background: #121215; border: 1px solid #009ee3; border-radius: 18px; padding: 24px; text-align: center; box-shadow: 0 20px 50px rgba(0,0,0,.6); }
            .badge { display: inline-block; background: #009ee3; color: #fff; font-weight: 700; font-size: 12px; padding: 5px 12px; border-radius: 999px; letter-spacing: .04em; }
            h1 { font-size: 20px; margin: 14px 0 4px; }
            p { color: #a1a1aa; font-size: 13px; margin: 4px 0; }
            .total { font-size: 28px; font-weight: 800; color: #ef4444; margin: 12px 0; }
            .qr { width: 170px; height: 170px; margin: 14px auto; background: #fff; border: 4px solid #009ee3; border-radius: 14px; display: flex; align-items: center; justify-content: center; color: #0f172a; font-weight: 800; font-size: 14px; flex-direction: column; gap: 6px; }
            .btn { width: 100%; margin-top: 14px; background: #009ee3; color: #fff; border: none; border-radius: 10px; padding: 12px 16px; font-size: 15px; font-weight: 700; cursor: pointer; }
            .btn:hover { background: #0086c3; }
          </style>
        </head>
        <body>
          <div class="card">
            <span class="badge">MERCADO PAGO · QR</span>
            <h1>${menu.nombre}</h1>
            <p>Cantidad: ${cantidad} · Mesa ${mesa}</p>
            <div class="total">${formatoMoneda(total)}</div>
            <div class="qr"><span>QR MERCADO PAGO</span><span style="font-size:11px;color:#009ee3">${codigoReferencia}</span></div>
            <p>Escaneá el código desde la app de Mercado Pago o confirmá tu pago abajo.</p>
            <button class="btn" onclick="window.opener && window.opener.postMessage({ tipo: 'MP_PAGO_OK' }, '*'); window.close();">Confirmar pago</button>
          </div>
        </body>
      </html>`);
    popup.document.close();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-mp"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCerrar();
      }}
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#009ee3]/70 bg-card shadow-2xl shadow-black/90">
        {/* Cabecera Mercado Pago */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#009ee3]/15 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#009ee3] text-white shadow-sm">
              <QrCode className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#38bdf8]">
                Mercado Pago
              </p>
              <h2 id="titulo-modal-mp" className="font-display text-lg font-bold text-cream">
                Pagá tu pedido con QR
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar ventana de Mercado Pago"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-muted transition hover:border-ember-hover hover:text-cream cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {/* Resumen del plato */}
          <div className="flex items-center gap-3 rounded-xl border border-crimson/40 bg-espresso/85 p-3">
            <img
              src={menu.imagen || FALLBACK_PLATO}
              alt={menu.nombre}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = FALLBACK_PLATO;
              }}
              className="h-14 w-14 shrink-0 rounded-lg object-cover border border-white/10"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-base font-bold text-cream">{menu.nombre}</p>
              <p className="text-xs text-muted">{formatoMoneda(menu.precio)} c/u</p>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-input px-1.5 py-1">
              <button
                type="button"
                onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                aria-label="Restar unidad"
                className="flex h-6 w-6 items-center justify-center rounded text-cream hover:bg-crimson/35 cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="min-w-5 text-center text-sm font-bold text-cream">{cantidad}</span>
              <button
                type="button"
                onClick={() => setCantidad((c) => Math.min(20, c + 1))}
                aria-label="Sumar unidad"
                className="flex h-6 w-6 items-center justify-center rounded text-cream hover:bg-crimson/35 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Mesa y total */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="mp-mesa"
                className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-muted"
              >
                Mesa asignada
              </label>
              <select
                id="mp-mesa"
                value={mesa}
                onChange={(e) => setMesa(e.target.value)}
                className="bistro-input py-2 text-sm"
              >
                {Array.from({ length: 12 }, (_, idx) => String(idx + 1)).map((num) => (
                  <option key={num} value={num}>
                    Mesa {num}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col justify-center rounded-xl border border-crimson/45 bg-espresso/85 px-4 py-2 text-right">
              <span className="text-[11px] uppercase tracking-wider text-muted">Total a pagar</span>
              <span className="font-display text-2xl font-bold text-ember-hover">
                {formatoMoneda(total)}
              </span>
            </div>
          </div>

          {/* Código QR */}
          <div className="space-y-2.5 text-center">
            <CodigoQRMercadoPago />
            <p className="text-xs text-muted">
              Escaneá el QR con la app de <strong className="text-cream">Mercado Pago</strong> ·
              Código <span className="font-mono text-[#38bdf8]">{codigoReferencia}</span>
            </p>
          </div>

          {/* Botones de acción */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => onConfirmarPago({ menu, cantidad, total, mesa })}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#009ee3] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#009ee3]/30 transition hover:bg-[#0086c3] cursor-pointer"
            >
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              Confirmar pago ({formatoMoneda(total)})
            </button>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={abrirVentanaExterna}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#38bdf8] transition hover:underline cursor-pointer"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                Abrir QR en ventana aparte
              </button>
              <span className="inline-flex items-center gap-1 text-[11px] text-muted">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                Pago protegido
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModalMercadoPago;
