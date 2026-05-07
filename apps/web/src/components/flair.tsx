"use client";

// Decorative SVG ornaments for the Ledger theme — restrained, monoline, currentColor.

export function FlairFleuron({ width = 220 }: { width?: number }) {
  return (
    <svg width={width} height="20" viewBox="0 0 220 20" fill="none" stroke="currentColor"
         strokeWidth="0.7" strokeLinecap="round">
      <line x1="0" y1="10" x2="92" y2="10" opacity="0.5"/>
      <line x1="128" y1="10" x2="220" y2="10" opacity="0.5"/>
      <g transform="translate(110 10)">
        <path d="M-8 0 C-6 -3 -3 -3 0 0 C3 3 6 3 8 0 C6 -3 3 -3 0 0 C-3 3 -6 3 -8 0 Z" fill="currentColor" stroke="none" opacity="0.85"/>
        <circle r="1.2" fill="currentColor" stroke="none"/>
      </g>
    </svg>
  );
}

export function FlairDropCapFrame({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none" stroke="currentColor"
         strokeWidth="0.8" strokeLinecap="round">
      <rect x="2" y="2" width="52" height="52" />
      <rect x="5" y="5" width="46" height="46" opacity="0.5" />
      <path d="M2 14 L14 2 M42 2 L54 14 M2 42 L14 54 M42 54 L54 42" opacity="0.7"/>
      <circle cx="28" cy="28" r="0.8" fill="currentColor" />
    </svg>
  );
}

export function FlairDoubleRule({ width = 200 }: { width?: number }) {
  return (
    <svg width={width} height="6" viewBox={`0 0 ${width} 6`} fill="none" stroke="currentColor" strokeWidth="0.6">
      <line x1="0" y1="1" x2={width} y2="1" />
      <line x1="0" y1="5" x2={width} y2="5" opacity="0.4"/>
    </svg>
  );
}

export function FlairCompassRose({ size = 120 }: { size?: number }) {
  const ticks = Array.from({ length: 32 }).map((_, i) => {
    const a = (i / 32) * Math.PI * 2;
    const x1 = 60 + Math.cos(a) * 50, y1 = 60 + Math.sin(a) * 50;
    const x2 = 60 + Math.cos(a) * (i % 4 === 0 ? 44 : 47);
    const y2 = 60 + Math.sin(a) * (i % 4 === 0 ? 44 : 47);
    return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} opacity="0.6"/>;
  });
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" stroke="currentColor"
         strokeWidth="0.7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="60" cy="60" r="52" opacity="0.5"/>
      <circle cx="60" cy="60" r="44"/>
      <circle cx="60" cy="60" r="22" opacity="0.6"/>
      <circle cx="60" cy="60" r="3" fill="currentColor" stroke="none"/>
      <path d="M60 8 L64 56 L60 60 L56 56 Z" fill="currentColor" opacity="0.7"/>
      <path d="M60 112 L56 64 L60 60 L64 64 Z" fill="currentColor" opacity="0.35"/>
      <path d="M8 60 L56 56 L60 60 L56 64 Z" fill="currentColor" opacity="0.45"/>
      <path d="M112 60 L64 64 L60 60 L64 56 Z" fill="currentColor" opacity="0.45"/>
      {ticks}
    </svg>
  );
}

export function FlairSigil({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="currentColor"
         strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="32" cy="32" r="28" opacity="0.5"/>
      <circle cx="32" cy="32" r="22"/>
      <path d="M32 10 L32 54 M10 32 L54 32" opacity="0.35"/>
      <path d="M16 16 L48 48 M48 16 L16 48" opacity="0.3"/>
      <path d="M22 40 L32 22 L42 40 Z" />
      <path d="M27 40 L32 30 L37 40 Z" opacity="0.6"/>
      <circle cx="32" cy="32" r="2.5" fill="currentColor" stroke="none"/>
      {[0, 90, 180, 270].map(a => (
        <g key={a} transform={`rotate(${a} 32 32)`}>
          <circle cx="32" cy="6" r="1.2" fill="currentColor" stroke="none"/>
        </g>
      ))}
    </svg>
  );
}
