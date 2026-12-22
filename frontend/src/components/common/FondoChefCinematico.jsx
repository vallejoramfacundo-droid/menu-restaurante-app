import { useEffect, useRef, useState } from "react";

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

// Llamas vivas realistas y chispas incandescentes suaves superpuestas sobre la sartén / base
const FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 v_uv;
  uniform float u_time;
  uniform vec2 u_res;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  float sparks(vec2 uv, float t) {
    float glow = 0.0;
    for (float i = 0.0; i < 22.0; i++) {
      float seed = i * 17.91 + 2.4;
      float speed = 0.11 + fract(sin(seed) * 43758.5453) * 0.19;
      float y = fract(t * speed + fract(sin(seed * 1.9) * 12345.6));
      float baseX = 0.16 + fract(sin(seed * 2.7) * 98765.4) * 0.36;
      float sway = sin(t * (1.5 + fract(seed) * 1.8) + seed) * 0.038;
      vec2 pos = vec2(baseX + sway, y * 0.94);
      vec2 diff = uv - pos;
      diff.x *= u_res.x / max(u_res.y, 1.0);
      float d = length(diff);
      float size = 0.0018 + fract(sin(seed * 3.3) * 5555.5) * 0.0026;
      float fade = smoothstep(0.0, 0.14, y) * smoothstep(0.95, 0.25, y);
      glow += (size / (d * d + 0.00016)) * 0.004 * fade;
    }
    return clamp(glow, 0.0, 1.3);
  }

  void main() {
    vec2 uv = v_uv;
    float aspect = u_res.x / max(u_res.y, 1.0);
    float t = u_time;

    vec2 p = vec2((uv.x - 0.5) * aspect * 2.3, uv.y * 2.5);
    vec2 q = vec2(
      fbm(p * 1.15 - vec2(0.0, t * 1.05)),
      fbm(p * 1.15 + vec2(4.1, -t * 1.35))
    );
    vec2 r = vec2(
      fbm(p * 1.75 + 1.35 * q - vec2(0.0, t * 1.65)),
      fbm(p * 1.75 + 1.35 * q + vec2(2.6, -t * 1.45))
    );
    float n = fbm(p * 2.05 + 1.3 * r - vec2(0.0, t * 2.0));

    // Llamas concentradas sobre la sartén (zona izquierda-centro) subiendo naturalmente
    float heightMask = 1.0 - smoothstep(0.05, 0.78, uv.y);
    float panFocus = exp(-pow((uv.x - 0.31) * 3.1, 2.0));
    float flame = (heightMask * panFocus * 1.15 + (n - 0.44) * 0.58 * panFocus) * (1.0 - smoothstep(0.50, 0.94, uv.y));
    flame = clamp(flame, 0.0, 1.15);

    vec3 col = vec3(0.0);
    col = mix(col, vec3(0.42, 0.03, 0.02), smoothstep(0.14, 0.40, flame));
    col = mix(col, vec3(0.86, 0.16, 0.05), smoothstep(0.35, 0.64, flame));
    col = mix(col, vec3(0.99, 0.46, 0.10), smoothstep(0.60, 0.86, flame));
    col = mix(col, vec3(1.00, 0.86, 0.52), smoothstep(0.84, 1.12, flame));

    // Chispas incandescentes suaves
    float sp = sparks(uv, t);
    col += vec3(1.0, 0.50, 0.16) * sp;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const compilarShader = (gl, tipo, fuente) => {
  const shader = gl.createShader(tipo);
  if (!shader) return null;
  gl.shaderSource(shader, fuente);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
};

export const CapaLlamasYChispas = ({ className = "" }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      powerPreference: "high-performance",
    });
    if (!gl) return undefined;

    const vs = compilarShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compilarShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return undefined;

    const programa = gl.createProgram();
    if (!programa) return undefined;
    gl.attachShader(programa, vs);
    gl.attachShader(programa, fs);
    gl.linkProgram(programa);
    if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) {
      gl.deleteProgram(programa);
      return undefined;
    }

    gl.useProgram(programa);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const locPos = gl.getAttribLocation(programa, "a_pos");
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

    const locTime = gl.getUniformLocation(programa, "u_time");
    const locRes = gl.getUniformLocation(programa, "u_res");

    const ajustarTamano = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor((rect.width || window.innerWidth) * dpr));
      const h = Math.max(1, Math.floor((rect.height || window.innerHeight) * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    ajustarTamano();
    window.addEventListener("resize", ajustarTamano);

    const movimientoReducido = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    let rafId = 0;
    const inicio = performance.now();

    const dibujar = (ahora) => {
      const segundos = movimientoReducido ? 3.5 : (ahora - inicio) * 0.001;
      gl.uniform1f(locTime, segundos);
      gl.uniform2f(locRes, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (!movimientoReducido) {
        rafId = window.requestAnimationFrame(dibujar);
      }
    };

    rafId = window.requestAnimationFrame(dibujar);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", ajustarTamano);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(programa);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none h-full w-full object-cover mix-blend-screen ${className}`}
    />
  );
};

export const EscenaChefFotografica = ({ pantallaCompleta = false }) => {
  const [videoListo, setVideoListo] = useState(false);

  return (
    <div
      aria-hidden={pantallaCompleta ? "true" : undefined}
      className={
        pantallaCompleta
          ? "pointer-events-none fixed inset-0 z-0 overflow-hidden bg-espresso"
          : "relative mx-auto aspect-video w-full max-w-2xl overflow-hidden rounded-2xl border border-crimson/60 bg-espresso shadow-2xl shadow-black/90"
      }
    >
      {/* Foto real del chef con Ken Burns cinematográfico lento cuando /chef-cocinando.mp4 aún no existe */}
      <img
        src="/chef-hero.jpg"
        alt={pantallaCompleta ? "" : "Chef cocinando a fuego vivo en sartén"}
        className={`h-full w-full object-cover object-center transition-opacity duration-700 ${
          videoListo ? "opacity-0" : "anim-ken-burns opacity-100"
        }`}
      />

      {/* Video real en bucle: se activa automáticamente al agregar public/chef-cocinando.mp4 */}
      <video
        src="/chef-cocinando.mp4"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        onCanPlay={() => setVideoListo(true)}
        onError={() => setVideoListo(false)}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
          videoListo ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Llamas vivas y chispas incandescentes en WebGL (mix-blend-screen sobre la sartén) */}
      <div className="pointer-events-none absolute inset-0">
        <CapaLlamasYChispas className={pantallaCompleta ? "opacity-60" : "opacity-55"} />
      </div>

      {/* Vapor cinematográfico suave ascendente y resplandor cálido alineado con la sartén */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="anim-pulso-brasa absolute bottom-2 left-[18%] h-44 w-60 rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(239,68,68,0.42) 0%, rgba(220,38,38,0.16) 45%, transparent 75%)",
          }}
        />
        <div
          className="anim-vapor-1 absolute bottom-12 left-[22%] h-36 w-36 rounded-full blur-2xl"
          style={{
            background:
              "radial-gradient(circle, rgba(255,245,235,0.22) 0%, rgba(255,245,235,0.06) 50%, transparent 75%)",
          }}
        />
        <div
          className="anim-vapor-2 absolute bottom-16 left-[28%] h-44 w-44 rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(255,240,225,0.24) 0%, rgba(255,240,225,0.07) 50%, transparent 75%)",
          }}
        />
        <div
          className="anim-vapor-3 absolute bottom-10 left-[35%] h-32 w-32 rounded-full blur-2xl"
          style={{
            background:
              "radial-gradient(circle, rgba(255,245,235,0.18) 0%, rgba(255,245,235,0.05) 55%, transparent 75%)",
          }}
        />
      </div>

      {/* Viñeta y velo oscuro para contraste cinematográfico */}
      <div
        className={
          pantallaCompleta
            ? "pointer-events-none absolute inset-0 bg-gradient-to-b from-espresso/90 via-espresso/65 to-espresso/92"
            : "pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/75 via-transparent to-espresso/30"
        }
      />
    </div>
  );
};

export default EscenaChefFotografica;
