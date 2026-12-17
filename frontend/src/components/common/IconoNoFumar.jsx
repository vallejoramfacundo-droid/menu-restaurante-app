const IconoNoFumar = ({ className = "h-5 w-5", ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
    {...props}
  >
    {/* Cigarrillo (cuerpo, filtro y punta) */}
    <rect x="5.8" y="12.7" width="9.2" height="2.6" rx="0.5" fill="currentColor" opacity="0.92" />
    <rect x="16.1" y="12.7" width="1.9" height="2.6" rx="0.4" fill="currentColor" opacity="0.72" />
    {/* Humo ascendente */}
    <path
      d="M15.8 11.2c0-1 .8-1.3.8-2.3 0-.6-.3-1.1-.8-1.4"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      opacity="0.85"
    />
    <path
      d="M18 11.2c0-.8.6-1.2.6-2 0-.5-.3-.9-.6-1.2"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      opacity="0.7"
    />
    {/* Separación limpia sobre el cigarrillo y barra diagonal */}
    <line
      x1="5.4"
      y1="5.4"
      x2="18.6"
      y2="18.6"
      stroke="var(--bg-espresso, #09090b)"
      strokeWidth="3.8"
      strokeLinecap="round"
    />
    {/* Círculo y tachado de prohibición */}
    <circle cx="12" cy="12" r="9.4" stroke="currentColor" strokeWidth="2.2" />
    <line
      x1="5.4"
      y1="5.4"
      x2="18.6"
      y2="18.6"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

export default IconoNoFumar;
