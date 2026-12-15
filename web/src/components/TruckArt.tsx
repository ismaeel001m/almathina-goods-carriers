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
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E6E3DC" />
        </linearGradient>
        <linearGradient id="goldEdge" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#A67C52" stopOpacity="0.25" />
          <stop offset="55%" stopColor="#A67C52" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#A67C52" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <ellipse cx="320" cy="292" rx="250" ry="14" fill="#16191D" opacity="0.12" />
      <rect x="72" y="72" width="330" height="150" rx="6" fill="url(#truckBody)" stroke="#C9C4B8" />
      <rect x="86" y="88" width="302" height="4" fill="url(#goldEdge)" />
      <path d="M402 96h104l52 54v72h-156z" fill="url(#truckBody)" stroke="#C9C4B8" />
      <path d="M418 108h74l40 44h-114z" fill="#5C626A" stroke="#8A9099" />
      <path d="M418 108h30v44h-30z" fill="#A8AFB7" opacity="0.9" />
      <rect x="470" y="176" width="72" height="18" rx="3" fill="#5C626A" stroke="#8A9099" />
      <circle cx="490" cy="200" r="6" fill="#A67C52" opacity="0.85" />
      <circle cx="540" cy="200" r="6" fill="#A67C52" opacity="0.85" />
      <rect x="62" y="222" width="524" height="14" rx="4" fill="#3A3F46" stroke="#16191D" />
      {[146, 250, 470].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="248" r="34" fill="#22262B" stroke="#16191D" strokeWidth="3" />
          <circle cx={cx} cy="248" r="15" fill="#D6D2C9" stroke="#8A9099" strokeWidth="2" />
          <circle cx={cx} cy="248" r="4" fill="#A67C52" opacity="0.9" />
        </g>
      ))}
      <path d="M430 150h36" stroke="#A67C52" strokeWidth="2" opacity="0.6" />
    </svg>
  );
}
