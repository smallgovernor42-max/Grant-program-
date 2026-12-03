import type {ProductItem} from '../data/luckyShrubData';

export function LuckyShrubSeal({size = 36}: {size?: number}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="32" cy="32" r="30" fill="#0E7C6B" />
      <circle cx="32" cy="32" r="27" stroke="#D5EFE6" strokeWidth="1.2" strokeOpacity="0.45" />
      <text
        x="32"
        y="28"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontSize="10.5"
        fontWeight="700"
        letterSpacing="1.6"
      >
        LUCKY
      </text>
      <text
        x="32"
        y="41"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontSize="10.5"
        fontWeight="700"
        letterSpacing="1.6"
      >
        SHRUB
      </text>
    </svg>
  );
}

export function BotanicalVisual({kind}: {kind: ProductItem['visualKind']}) {
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-gradient-to-br from-[#EDF5F1] via-[#F4F7F5] to-[#E6EEF8] flex items-center justify-center p-6">
      {kind === 'terrarium' && (
        <svg viewBox="0 0 200 150" className="w-full h-full max-w-[190px]" aria-hidden="true">
          <ellipse cx="100" cy="130" rx="52" ry="9" fill="#0E7C6B" fillOpacity="0.12" />
          <path
            d="M66 36 C66 28 134 28 134 36 L146 96 C148 114 132 126 100 126 C68 126 52 114 54 96 Z"
            fill="#FFFFFF"
            fillOpacity="0.72"
            stroke="#0E7C6B"
            strokeWidth="2.5"
          />
          <path d="M58 102 Q100 112 142 102 L140 112 Q100 124 60 112 Z" fill="#8C6D4F" />
          <path d="M62 94 Q100 102 138 94 L141 103 Q100 112 59 103 Z" fill="#1F8A70" />
          <path d="M100 94 C100 72 84 62 76 54 C89 54 98 64 100 78 Z" fill="#0E7C6B" />
          <path d="M100 94 C102 68 118 58 126 48 C113 50 103 62 100 78 Z" fill="#189882" />
          <ellipse cx="100" cy="36" rx="34" ry="7" fill="none" stroke="#0E7C6B" strokeWidth="2.2" />
        </svg>
      )}

      {kind === 'wall-planter' && (
        <svg viewBox="0 0 200 150" className="w-full h-full max-w-[190px]" aria-hidden="true">
          <line x1="65" y1="20" x2="65" y2="132" stroke="#344B44" strokeWidth="2.5" />
          <line x1="135" y1="20" x2="135" y2="132" stroke="#344B44" strokeWidth="2.5" />
          {[
            {x: 54, y: 44},
            {x: 100, y: 66},
            {x: 135, y: 40},
          ].map((p, idx) => (
            <g key={idx}>
              <ellipse cx={p.x} cy={p.y - 6} rx="18" ry="12" fill="#15846F" />
              <ellipse cx={p.x - 7} cy={p.y - 10} rx="10" ry="8" fill="#23A189" />
              <path
                d={`M${p.x - 16} ${p.y} L${p.x + 16} ${p.y} L${p.x + 12} ${p.y + 28} L${p.x - 12} ${p.y + 28} Z`}
                fill="#C7D3CE"
                stroke="#425851"
                strokeWidth="2"
              />
            </g>
          ))}
        </svg>
      )}

      {kind === 'monstera' && (
        <svg viewBox="0 0 200 150" className="w-full h-full max-w-[190px]" aria-hidden="true">
          <ellipse cx="100" cy="132" rx="44" ry="7" fill="#0E7C6B" fillOpacity="0.12" />
          <path d="M74 92 L126 92 L119 128 L81 128 Z" fill="#EFECE6" stroke="#2D413B" strokeWidth="2" />
          <path d="M100 92 C98 68 82 44 64 36 C74 58 84 74 100 92 Z" fill="#0E7C6B" />
          <path d="M100 92 C104 62 126 40 144 36 C132 60 116 74 100 92 Z" fill="#1C9A83" />
          <path d="M100 84 C92 54 100 28 112 22 C112 42 108 62 100 84 Z" fill="#D5EFE6" stroke="#0E7C6B" strokeWidth="2" />
        </svg>
      )}

      {kind === 'ceramic-set' && (
        <svg viewBox="0 0 200 150" className="w-full h-full max-w-[190px]" aria-hidden="true">
          <ellipse cx="100" cy="128" rx="60" ry="9" fill="#0E7C6B" fillOpacity="0.1" />
          <rect x="44" y="70" width="48" height="50" rx="8" fill="#FFFFFF" stroke="#2D413B" strokeWidth="2" />
          <circle cx="68" cy="56" r="16" fill="#1A8B74" />
          <rect x="108" y="84" width="46" height="36" rx="8" fill="#E7E1D8" stroke="#2D413B" strokeWidth="2" />
          <ellipse cx="131" cy="84" rx="18" ry="5" fill="#0E7C6B" />
        </svg>
      )}

      {kind === 'succulent-tray' && (
        <svg viewBox="0 0 200 150" className="w-full h-full max-w-[190px]" aria-hidden="true">
          <rect x="36" y="96" width="128" height="24" rx="4" fill="#B58963" stroke="#5E432D" strokeWidth="2" />
          {[58, 100, 142].map((cx, i) => (
            <g key={i}>
              <path d={`M${cx - 14} 78 L${cx + 14} 78 L${cx + 10} 96 L${cx - 10} 96 Z`} fill="#D87A56" />
              <circle cx={cx} cy="66" r="14" fill={i === 1 ? '#189882' : '#0E7C6B'} />
              <circle cx={cx} cy="66" r="7" fill="#9EE0CE" />
            </g>
          ))}
        </svg>
      )}

      {kind === 'studio-design' && (
        <svg viewBox="0 0 200 150" className="w-full h-full max-w-[190px]" aria-hidden="true">
          <rect x="34" y="28" width="132" height="94" rx="8" fill="#FFFFFF" stroke="#0E7C6B" strokeWidth="2" />
          <line x1="34" y1="54" x2="166" y2="54" stroke="#D5EFE6" strokeWidth="2" />
          <circle cx="72" cy="88" r="20" fill="#0E7C6B" fillOpacity="0.18" stroke="#0E7C6B" strokeWidth="2" />
          <circle cx="72" cy="88" r="8" fill="#0E7C6B" />
          <rect x="106" y="72" width="42" height="10" rx="2" fill="#189882" fillOpacity="0.45" />
          <rect x="106" y="90" width="30" height="8" rx="2" fill="#0E7C6B" fillOpacity="0.25" />
        </svg>
      )}
    </div>
  );
}
