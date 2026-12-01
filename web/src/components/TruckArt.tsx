export function TruckArt({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 320"
      className={className}
      role="img"
      aria-label="Goods carrier lorry, side view"
    >
      <defs>
        <linearGradient id="truckBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1C2C3E" />
          <stop offset="100%" stopColor="#0D1825" />
        </linearGradient>
        <linearGradient id="goldEdge" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#C9A227" stopOpacity="0.25" />
          <stop offset="55%" stopColor="#E4C765" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#C9A227" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <ellipse cx="320" cy="292" rx="250" ry="14" fill="#08111C" opacity="0.8" />
      <rect x="72" y="72" width="330" height="150" rx="6" fill="url(#truckBody)" stroke="#2A3B4E" />
      <rect x="86" y="88" width="302" height="4" fill="url(#goldEdge)" />
      <path d="M402 96h104l52 54v72h-156z" fill="url(#truckBody)" stroke="#2A3B4E" />
      <path d="M418 108h74l40 44h-114z" fill="#0B1622" stroke="#3A4E63" />
      <path d="M418 108h30v44h-30z" fill="#12222F" opacity="0.9" />
      <rect x="470" y="176" width="72" height="18" rx="3" fill="#0B1622" stroke="#3A4E63" />
      <circle cx="490" cy="200" r="6" fill="#E4C765" opacity="0.85" />
      <circle cx="540" cy="200" r="6" fill="#E4C765" opacity="0.85" />
      <rect x="62" y="222" width="524" height="14" rx="4" fill="#15222F" stroke="#2A3B4E" />
      {[146, 250, 470].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="248" r="34" fill="#0A1119" stroke="#22303F" strokeWidth="3" />
          <circle cx={cx} cy="248" r="15" fill="#15222F" stroke="#3A4E63" strokeWidth="2" />
          <circle cx={cx} cy="248" r="4" fill="#C9A227" opacity="0.7" />
        </g>
      ))}
      <path d="M430 150h36" stroke="#C9A227" strokeWidth="2" opacity="0.5" />
    </svg>
  );
}
