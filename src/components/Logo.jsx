/* Seal: a coin-struck AB monogram ringed with the house name (Bulgari's coin jewellery, Roman V).
   Wordmark: ABDVLBAQEE in inscription capitals. */
export function Seal({ size = 44, color = "currentColor", ring = true, id = "s" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <defs><path id={`arc-${id}`} d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" /></defs>
      <circle cx="50" cy="50" r="48" fill="none" stroke={color} strokeWidth="1.6" />
      <circle cx="50" cy="50" r="29" fill="none" stroke={color} strokeWidth="0.9" />
      {ring && (
        <text fill={color} fontFamily="Cinzel, serif" fontSize="8.4" fontWeight="600" letterSpacing="2.1">
          <textPath href={`#arc-${id}`} startOffset="0" textLength="230" lengthAdjust="spacing">ABDVLBAQEE · GOLD · LAGOS ·</textPath>
        </text>
      )}
      <path d="M50 26.5 l2.4 3 -2.4 3 -2.4 -3z" fill={color} />
      <text x="50" y="62" textAnchor="middle" fill={color} fontFamily="Cinzel, serif" fontSize="27" fontWeight="500" letterSpacing="-2.5">AB</text>
    </svg>
  );
}

export function Wordmark({ color = "currentColor", sub = true, height = 34 }) {
  return (
    <svg height={height} viewBox="0 0 300 64" aria-label="Abdulbaqee Gold" role="img">
      <text x="150" y="36" textAnchor="middle" fill={color} fontFamily="Cinzel, serif" fontSize="34" fontWeight="500" letterSpacing="7">ABDVLBAQEE</text>
      {sub && (
        <g fill={color}>
          <rect x="70" y="50" width="44" height="0.9" />
          <text x="150" y="54" textAnchor="middle" fontFamily="Manrope, sans-serif" fontSize="9.5" fontWeight="600" letterSpacing="5.5">GOLD · LAGOS</text>
          <rect x="186" y="50" width="44" height="0.9" />
        </g>
      )}
    </svg>
  );
}
