const AnimacionChefCocinando = () => (
  <div className="relative mx-auto flex w-full max-w-md items-center justify-center overflow-hidden rounded-2xl border border-crimson/55 bg-gradient-to-b from-espresso via-card to-espresso p-5 shadow-2xl shadow-black/80">
    {/* Halo cálido de las brasas */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-10 right-8 h-40 w-40 rounded-full bg-ember/25 blur-3xl"
    />

    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 280 210"
      role="img"
      aria-label="Animación de un chef cocinando a fuego vivo"
      className="relative z-10 h-auto w-full max-w-sm"
    >
      {/* Mesada de cocina */}
      <rect x="20" y="176" width="240" height="12" rx="6" fill="#1a1a1f" stroke="#991b1b" strokeWidth="1.5" />
      <rect x="148" y="166" width="76" height="10" rx="3" fill="#27272a" stroke="#52525b" strokeWidth="1.2" />

      {/* Llamas bajo la sartén */}
      <g className="anim-chef-flame">
        <path
          d="M166 166 C164 156 172 152 174 144 C178 152 182 154 184 142 C190 150 194 152 196 145 C201 153 206 158 202 166 Z"
          fill="#dc2626"
        />
        <path
          d="M174 166 C173 159 179 156 184 150 C189 156 195 159 193 166 Z"
          fill="#ef4444"
        />
        <path
          d="M179 166 C179 162 182 160 184 157 C187 160 190 162 189 166 Z"
          fill="#fca5a5"
        />
      </g>

      {/* Vapor aromático ascendente */}
      <g fill="none" stroke="#fca5a5" strokeWidth="2.4" strokeLinecap="round">
        <path className="anim-chef-steam-1" d="M168 112 C163 102 173 95 168 85" />
        <path className="anim-chef-steam-2" d="M186 106 C181 95 192 88 186 76" />
        <path className="anim-chef-steam-3" d="M204 112 C199 102 209 94 204 84" />
      </g>

      {/* Cuerpo y cabeza del Chef */}
      <g className="anim-chef-hop">
        {/* Torso / chaqueta negra con botones rojos */}
        <path
          d="M54 176 L62 114 C64 102 74 96 88 96 C102 96 112 102 114 114 L122 176 Z"
          fill="#18181b"
          stroke="#991b1b"
          strokeWidth="2"
        />
        {/* Pañuelo rojo de chef */}
        <path d="M76 98 L88 112 L100 98 Z" fill="#dc2626" />
        {/* Botones de chaqueta */}
        <circle cx="82" cy="126" r="2.5" fill="#ef4444" />
        <circle cx="94" cy="126" r="2.5" fill="#ef4444" />
        <circle cx="82" cy="140" r="2.5" fill="#ef4444" />
        <circle cx="94" cy="140" r="2.5" fill="#ef4444" />
        {/* Delantal rojo oscuro */}
        <path d="M62 148 H114 L118 176 H58 Z" fill="#7f1d1d" opacity="0.85" />

        {/* Cuello y cabeza */}
        <rect x="81" y="86" width="14" height="12" rx="4" fill="#f3c6a5" />
        <circle cx="88" cy="70" r="20" fill="#f3c6a5" stroke="#d4a07c" strokeWidth="1.5" />

        {/* Ojos y sonrisa */}
        <circle cx="81" cy="68" r="2.2" fill="#09090b" />
        <circle cx="95" cy="68" r="2.2" fill="#09090b" />
        {/* Bigote estilizado */}
        <path
          d="M78 76 C82 73 86 75 88 76 C90 75 94 73 98 76 C95 79 91 79 88 78 C85 79 81 79 78 76 Z"
          fill="#27272a"
        />
        <path d="M83 82 Q88 86 93 82" fill="none" stroke="#991b1b" strokeWidth="1.8" strokeLinecap="round" />

        {/* Gorro de chef (toque) */}
        <path
          d="M68 54 C61 44 68 30 79 31 C82 22 95 22 98 31 C109 30 115 44 108 54 Z"
          fill="#f8fafc"
          stroke="#e2e8f0"
          strokeWidth="1.5"
        />
        <rect x="69" y="51" width="38" height="9" rx="3" fill="#f8fafc" stroke="#dc2626" strokeWidth="1.6" />
        <line x1="78" y1="36" x2="78" y2="49" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="88" y1="32" x2="88" y2="49" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="98" y1="36" x2="98" y2="49" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" />
      </g>

      {/* Brazo derecho + sartén salteando */}
      <g className="anim-chef-toss">
        {/* Brazo */}
        <path
          d="M108 118 Q122 132 132 138"
          fill="none"
          stroke="#18181b"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          d="M108 118 Q122 132 132 138"
          fill="none"
          stroke="#991b1b"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Mano */}
        <circle cx="133" cy="139" r="5.5" fill="#f3c6a5" />
        {/* Mango de la sartén */}
        <line x1="133" y1="139" x2="158" y2="139" stroke="#dc2626" strokeWidth="5" strokeLinecap="round" />
        {/* Cuerpo de la sartén */}
        <path
          d="M155 135 H220 L214 149 C212 153 208 155 204 155 H171 C166 155 162 153 160 149 Z"
          fill="#27272a"
          stroke="#f8fafc"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />

        {/* Ingredientes saltando al ritmo del salteado */}
        <circle className="anim-chef-ing-1" cx="174" cy="127" r="4.5" fill="#ef4444" />
        <rect className="anim-chef-ing-2" x="186" y="121" width="9" height="6" rx="2.5" fill="#22c55e" />
        <circle className="anim-chef-ing-3" cx="203" cy="126" r="4" fill="#f59e0b" />
      </g>
    </svg>
  </div>
);

export default AnimacionChefCocinando;
