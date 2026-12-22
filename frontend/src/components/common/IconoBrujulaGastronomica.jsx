const IconoBrujulaGastronomica = ({ className = "h-6 w-6", ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={`block shrink-0 ${className}`}
    {...props}
  >
    {/* Aro exterior de la brújula con margen limpio */}
    <circle cx="12" cy="12" r="9.2" stroke="currentColor" strokeWidth="1.6" />

    {/* Marcas diagonales de la rosa de los vientos */}
    <path
      d="M6.6 6.6L8 8M17.4 6.6L16 8M6.6 17.4L8 16M17.4 17.4L16 16"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      opacity="0.7"
    />

    {/* Agujas laterales Este / Oeste */}
    <path d="M4.3 12L8.9 10.75V13.25L4.3 12Z" fill="currentColor" opacity="0.9" />
    <path d="M19.7 12L15.1 10.75V13.25L19.7 12Z" fill="currentColor" opacity="0.9" />

    {/* Tenedor apuntando al Norte (arriba) */}
    <path
      d="M9.8 4.7V7.1C9.8 8.15 10.7 8.75 12 8.75C13.3 8.75 14.2 8.15 14.2 7.1V4.7"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 4.7V10.6"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    />

    {/* Cuchara apuntando al Sur (abajo) */}
    <path
      d="M12 13.4V15.1"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
    />
    <ellipse cx="12" cy="17.15" rx="2.05" ry="2.45" fill="currentColor" />

    {/* Eje central de la brújula */}
    <circle
      cx="12"
      cy="12"
      r="1.45"
      fill="var(--bg-espresso, #09090b)"
      stroke="currentColor"
      strokeWidth="1.4"
    />
  </svg>
);

export default IconoBrujulaGastronomica;
