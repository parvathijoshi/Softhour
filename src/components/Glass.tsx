import { useId } from 'react';

interface GlassProps {
  /** Fill fraction, 0..1. */
  pct: number;
  accent: string;
  total: number;
  count: number;
}

/** A tall measuring glass that fills with water as glasses are logged. */
export function Glass({ pct, accent, total, count }: GlassProps) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, '');
  const clamped = Math.max(0, Math.min(1, pct));
  // Water body top starts at y=26; the inner floor sits at y≈172.
  const travel = 146;
  const dy = (1 - clamped) * travel;

  const interior = 'M36.5 34 L103.5 34 L96 166 Q95.2 173.5 87.5 173.5 L52.5 173.5 Q44.8 173.5 44 166 Z';
  const outer = 'M31 25 L109 25 L100 168 Q98.8 178.5 88 178.5 L52 178.5 Q41.2 178.5 40 168 Z';

  const ticks = Array.from({ length: Math.max(0, total - 1) }, (_, i) => {
    const y = 173.5 - ((i + 1) * 139.5) / total;
    const xr = 103.5 - 7.5 * ((y - 34) / 139.5);
    return { y, x1: xr - 8, x2: xr - 1 };
  });

  return (
    <svg
      className="glass"
      viewBox="0 0 140 196"
      role="img"
      aria-label={`${count} of ${total} glasses of water`}
    >
      <defs>
        <clipPath id={`${u}-clip`}>
          <path d={interior} />
        </clipPath>
        <linearGradient id={`${u}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={accent} stopOpacity="0.95" />
          <stop offset="1" stopColor={accent} stopOpacity="0.6" />
        </linearGradient>
      </defs>

      <ellipse cx="70" cy="187" rx="46" ry="6" fill="#000000" opacity="0.2" />
      <path d={outer} fill="#ffffff" fillOpacity="0.06" />

      <g clipPath={`url(#${u}-clip)`}>
        <g
          style={{
            transform: `translateY(${dy}px)`,
            transition: 'transform 0.65s cubic-bezier(0.22, 0.9, 0.3, 1)',
          }}
        >
          <path
            d="M20 30 Q 45 21 70 30 T 120 30 L120 240 L20 240 Z"
            fill={`url(#${u}-water)`}
          />
          <path
            d="M20 30 Q 45 21 70 30 T 120 30"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <g fill="#ffffff" fillOpacity="0.32">
            <circle cx="58" cy="66" r="2.6" />
            <circle cx="80" cy="88" r="2" />
            <circle cx="64" cy="112" r="1.8" />
            <circle cx="84" cy="134" r="2.3" />
            <circle cx="60" cy="150" r="1.6" />
          </g>
          <g stroke="#ffffff" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round">
            <path d="M50 48 H 72" />
            <path d="M78 56 H 88" />
          </g>
        </g>
      </g>

      {/* measuring ticks */}
      <g stroke="var(--glass-ink, rgba(244,234,217,0.35))" strokeWidth="1.6" strokeLinecap="round">
        {ticks.map((t, i) => (
          <line key={i} x1={t.x1} y1={t.y} x2={t.x2} y2={t.y} />
        ))}
      </g>

      {/* glass silhouette & highlights */}
      <path
        d={outer}
        fill="none"
        stroke="var(--glass-ink, rgba(244,234,217,0.5))"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <ellipse
        cx="70"
        cy="25"
        rx="39"
        ry="6.5"
        fill="none"
        stroke="var(--glass-ink, rgba(244,234,217,0.55))"
        strokeWidth="2.4"
      />
      <path
        d="M45 42 L51 156"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.3"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M94 44 L90 92"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.16"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
