import { useEffect, useRef, useState } from "react";

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

// Shader GLSL de fuego volumétrico con domain-warped FBM y chispas incandescentes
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
      p = rot * p * 2.03 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  float sparks(vec2 uv, float t) {
    float glow = 0.0;
    for (float i = 0.0; i < 18.0; i++) {
      float seed = i * 19.37 + 3.1;
      float speed = 0.14 + fract(sin(seed) * 43758.5453) * 0.22;
      float y = fract(t * speed + fract(sin(seed * 1.7) * 12345.6));
      float baseX = fract(sin(seed * 2.3) * 98765.4);
      float sway = sin(t * (1.8 + fract(seed) * 2.0) + seed) * 0.045;
      vec2 pos = vec2(baseX + sway, y * 0.92);
      vec2 diff = uv - pos;
      diff.x *= u_res.x / max(u_res.y, 1.0);
      float d = length(diff);
      float size = 0.0022 + fract(sin(seed * 3.1) * 5555.5) * 0.0032;
      float fade = smoothstep(0.0, 0.15, y) * smoothstep(0.95, 0.25, y);
      glow += (size / (d * d + 0.00018)) * 0.0045 * fade;
    }
    return clamp(glow, 0.0, 1.4);
  }

  void main() {
    vec2 uv = v_uv;
    float aspect = u_res.x / max(u_res.y, 1.0);
    float t = u_time;

    // Coordenadas escaladas para lenguas de fuego verticales subiendo desde abajo
    vec2 p = vec2((uv.x - 0.5) * aspect * 2.4, uv.y * 2.6);

    // Distorsión turbulenta en dos capas (domain warping)
    vec2 q = vec2(
      fbm(p * 1.15 - vec2(0.0, t * 1.15)),
      fbm(p * 1.15 + vec2(4.2, -t * 1.45))
    );
    vec2 r = vec2(
      fbm(p * 1.8 + 1.4 * q - vec2(0.0, t * 1.85)),
      fbm(p * 1.8 + 1.4 * q + vec2(2.8, -t * 1.55))
    );
    float n = fbm(p * 2.1 + 1.35 * r - vec2(0.0, t * 2.25));

    // Envolvente vertical: fuego denso abajo, lenguas irregulares subiendo hacia arriba
    float heightMask = 1.0 - smoothstep(0.02, 0.88, uv.y);
    float edgeBoost = 0.85 + 0.25 * sin(uv.x * 3.14159);
    float flame = (heightMask * edgeBoost + (n - 0.36) * 0.82) * (1.0 - smoothstep(0.52, 0.98, uv.y));
    flame = clamp(flame, 0.0, 1.25);

    // Paleta realista de fuego: negro -> rojo profundo -> rojo/naranja -> núcleo dorado cálido
    vec3 col = vec3(0.0);
    col = mix(col, vec3(0.45, 0.03, 0.02), smoothstep(0.10, 0.36, flame));
    col = mix(col, vec3(0.86, 0.14, 0.05), smoothstep(0.30, 0.60, flame));
    col = mix(col, vec3(0.98, 0.42, 0.08), smoothstep(0.55, 0.82, flame));
    col = mix(col, vec3(1.00, 0.84, 0.48), smoothstep(0.80, 1.12, flame));

    // Brasas / partículas incandescentes flotando hacia arriba
    float sp = sparks(uv, t);
    col += vec3(1.0, 0.46, 0.14) * sp;

    // Resplandor base suave en la parte inferior
    float baseGlow = exp(-uv.y * 5.5) * 0.22;
    col += vec3(0.85, 0.12, 0.06) * baseGlow;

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

const FondoFuegoReal = () => {
  const canvasRef = useRef(null);
  const [videoActivo, setVideoActivo] = useState(false);

  useEffect(() => {
    if (videoActivo) return undefined;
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
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(window.innerWidth * dpr));
      const h = Math.max(1, Math.floor(window.innerHeight * dpr));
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
      const segundos = movimientoReducido ? 3.2 : (ahora - inicio) * 0.001;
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
  }, [videoActivo]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-espresso"
    >
      {/* Respaldo inmediato en WebGL (llamas reales con ruido FBM y brasas incandescentes) */}
      {!videoActivo && (
        <canvas
          ref={canvasRef}
          className="h-full w-full object-cover opacity-80 mix-blend-screen"
        />
      )}

      {/* Video real a pantalla completa: se activa automáticamente cuando exista public/fuego.mp4 */}
      <video
        src="/fuego.mp4"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        onCanPlay={() => setVideoActivo(true)}
        onError={() => setVideoActivo(false)}
        className={`absolute inset-0 h-full w-full object-cover mix-blend-screen transition-opacity duration-700 ${
          videoActivo ? "opacity-75" : "opacity-0"
        }`}
      />

      {/* Velo oscuro superior y lateral para garantizar nitidez y contraste del contenido */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-espresso/55 to-espresso/90" />
    </div>
  );
};

export default FondoFuegoReal;
