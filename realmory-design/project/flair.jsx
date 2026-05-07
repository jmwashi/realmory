/* global React */
// Decorative SVG ornaments — restrained, monoline, currentColor.

const FlairCompassRose = ({ size = 120 }) => (
  <svg width={size} height={size} viewBox="0 0 120 120" fill="none" stroke="currentColor"
       strokeWidth="0.7" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="60" cy="60" r="52" opacity="0.5"/>
    <circle cx="60" cy="60" r="44"/>
    <circle cx="60" cy="60" r="22" opacity="0.6"/>
    <circle cx="60" cy="60" r="3" fill="currentColor" stroke="none"/>
    {/* Cardinal points */}
    <path d="M60 8 L64 56 L60 60 L56 56 Z" fill="currentColor" opacity="0.7"/>
    <path d="M60 112 L56 64 L60 60 L64 64 Z" fill="currentColor" opacity="0.35"/>
    <path d="M8 60 L56 56 L60 60 L56 64 Z" fill="currentColor" opacity="0.45"/>
    <path d="M112 60 L64 64 L60 60 L64 56 Z" fill="currentColor" opacity="0.45"/>
    {/* Diagonals */}
    <path d="M23 23 L52 52 L60 60 L52 60 Z" opacity="0.4"/>
    <path d="M97 23 L68 52 L60 60 L68 60 Z" opacity="0.4"/>
    <path d="M23 97 L52 68 L60 60 L52 60 Z" opacity="0.4"/>
    <path d="M97 97 L68 68 L60 60 L68 60 Z" opacity="0.4"/>
    {/* Tick marks */}
    {Array.from({length: 32}).map((_, i) => {
      const a = (i / 32) * Math.PI * 2;
      const x1 = 60 + Math.cos(a) * 50, y1 = 60 + Math.sin(a) * 50;
      const x2 = 60 + Math.cos(a) * (i % 4 === 0 ? 44 : 47), y2 = 60 + Math.sin(a) * (i % 4 === 0 ? 44 : 47);
      return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} opacity="0.6"/>;
    })}
    <text x="60" y="20" textAnchor="middle" fontSize="6" fontFamily="JetBrains Mono, monospace"
          fill="currentColor" stroke="none" opacity="0.7" letterSpacing="0.1em">N</text>
  </svg>
);

// Atlas: corner brackets
const FlairCornerBracket = ({ size = 18, rot = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="1" style={{transform: `rotate(${rot}deg)`}}>
    <path d="M2 10 V2 H10"/>
    <path d="M5 7 V5 H7" opacity="0.5"/>
  </svg>
);

// Ledger: manuscript fleuron divider
const FlairFleuron = ({ width = 220 }) => (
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

// Cinder: sigil/seal mark
const FlairSigil = ({ size = 64 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="currentColor"
       strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="32" cy="32" r="28" opacity="0.5"/>
    <circle cx="32" cy="32" r="22"/>
    <path d="M32 10 L32 54 M10 32 L54 32" opacity="0.35"/>
    <path d="M16 16 L48 48 M48 16 L16 48" opacity="0.3"/>
    {/* Inner triangle alembic */}
    <path d="M22 40 L32 22 L42 40 Z" />
    <path d="M27 40 L32 30 L37 40 Z" opacity="0.6"/>
    <circle cx="32" cy="32" r="2.5" fill="currentColor" stroke="none"/>
    {/* Outer marks */}
    {[0, 90, 180, 270].map(a => (
      <g key={a} transform={`rotate(${a} 32 32)`}>
        <circle cx="32" cy="6" r="1.2" fill="currentColor" stroke="none"/>
      </g>
    ))}
  </svg>
);

// Wax seal pill background
const FlairWaxBlob = ({ size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="currentColor">
    <path d="M18 2 C22 3 26 1 28 4 C32 6 33 10 32 14 C35 17 35 22 32 25 C33 29 30 33 26 33 C23 35 19 35 16 33 C12 35 7 33 5 29 C2 27 1 23 3 19 C0 16 1 11 4 9 C5 5 9 2 14 3 C15 1 17 1 18 2 Z" opacity="0.95"/>
  </svg>
);

// Ink splatter dot (cinder marginalia)
const FlairInkSplat = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor">
    <circle cx="8" cy="8" r="3.5" opacity="0.9"/>
    <circle cx="13" cy="6" r="0.8" opacity="0.7"/>
    <circle cx="3" cy="11" r="0.6" opacity="0.6"/>
    <circle cx="11.5" cy="12" r="0.5" opacity="0.5"/>
  </svg>
);

// Ledger drop-cap frame (decorative box)
const FlairDropCapFrame = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 56 56" fill="none" stroke="currentColor"
       strokeWidth="0.8" strokeLinecap="round">
    <rect x="2" y="2" width="52" height="52" />
    <rect x="5" y="5" width="46" height="46" opacity="0.5" />
    <path d="M2 14 L14 2 M42 2 L54 14 M2 42 L14 54 M42 54 L54 42" opacity="0.7"/>
    <circle cx="28" cy="28" r="0.8" fill="currentColor" />
  </svg>
);

// Atlas hairline-double-rule
const FlairDoubleRule = ({ width = 200 }) => (
  <svg width={width} height="6" viewBox={`0 0 ${width} 6`} fill="none" stroke="currentColor" strokeWidth="0.6">
    <line x1="0" y1="1" x2={width} y2="1" />
    <line x1="0" y1="5" x2={width} y2="5" opacity="0.4"/>
  </svg>
);

window.RM_Flair = {
  CompassRose: FlairCompassRose,
  CornerBracket: FlairCornerBracket,
  Fleuron: FlairFleuron,
  Sigil: FlairSigil,
  WaxBlob: FlairWaxBlob,
  InkSplat: FlairInkSplat,
  DropCapFrame: FlairDropCapFrame,
  DoubleRule: FlairDoubleRule,
};
