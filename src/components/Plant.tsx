import type { CSSProperties } from 'react';
import type { PlantStage } from '../lib/garden';

interface PlantArtProps {
  stage: PlantStage;
  variant: number;
  accent: string;
  stem?: string;
  center?: string;
}

/** Draws a little plant with its root at (0, 0), growing upward. */
export function PlantArt({
  stage,
  variant,
  accent,
  stem = 'var(--plant-stem, #86c79f)',
  center = 'var(--plant-center, #ffd98a)',
}: PlantArtProps) {
  const v = ((variant % 5) + 5) % 5;

  if (stage === 0) {
    return (
      <g className="plant-art">
        <ellipse cx="0" cy="0" rx="5.5" ry="1.7" fill={stem} opacity="0.3" />
        <path d="M0 0 C -1 -5 1 -8 0 -12" fill="none" stroke={stem} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M0 -8 C -5 -8 -8 -11 -8 -14 C -4 -14 -1 -12 0 -8 Z" fill={stem} opacity="0.92" />
        <path d="M0 -9 C 5 -9 8 -12 8 -15 C 4 -15 1 -13 0 -9 Z" fill={stem} opacity="0.72" />
      </g>
    );
  }

  const h = stage === 1 ? 22 : stage === 2 ? 34 : 40;
  const leafScale = stage === 1 ? 0.72 : 1;

  const head = (() => {
    if (stage === 2) {
      return (
        <g transform={`translate(0 ${-h})`}>
          <path
            d="M0 4 C -5 2 -5 -3 -3 -5 C -1 -3 0 -1 0 0 C 0 -1 1 -3 3 -5 C 5 -3 5 2 0 4 Z"
            fill={stem}
            opacity="0.85"
          />
          <ellipse cx="0" cy="-6" rx="4.4" ry="7.2" fill={accent} />
          <path
            d="M-1.6 -9 C -2.4 -6 -2.2 -3 -0.8 -1"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.4"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </g>
      );
    }
    if (stage !== 3) return null;

    switch (v) {
      case 1: // tulip cup
        return (
          <g transform={`translate(0 ${-h})`}>
            <path
              d="M -8 2 C -10 -8 -4 -13 0 -7 C 4 -13 10 -8 8 2 C 7 7 -7 7 -8 2 Z"
              fill={accent}
            />
            <path
              d="M 0 -7 C -1 -2 -1 3 0 6"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.28"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </g>
        );
      case 2: // daisy
        return (
          <g transform={`translate(0 ${-h})`}>
            {Array.from({ length: 8 }).map((_, i) => (
              <ellipse
                key={i}
                cx="0"
                cy="-6.5"
                rx="2.3"
                ry="5.2"
                fill={accent}
                transform={`rotate(${i * 45})`}
              />
            ))}
            <circle cx="0" cy="0" r="3.4" fill={center} />
          </g>
        );
      case 3: // lavender spike
        return (
          <g transform={`translate(0 ${-h})`}>
            <path d="M0 6 C 1 0 -1 -4 0 -8" fill="none" stroke={stem} strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="-3.4" cy="2" r="2.7" fill={accent} opacity="0.85" />
            <circle cx="3.4" cy="-0.5" r="2.7" fill={accent} />
            <circle cx="-3" cy="-3.5" r="2.6" fill={accent} />
            <circle cx="2.8" cy="-6.6" r="2.5" fill={accent} opacity="0.9" />
            <circle cx="0" cy="-10" r="2.8" fill={accent} />
            <circle cx="-0.8" cy="-10.6" r="0.9" fill="#ffffff" opacity="0.35" />
          </g>
        );
      case 4: // cosmos
        return (
          <g transform={`translate(0 ${-h})`}>
            {Array.from({ length: 6 }).map((_, i) => (
              <ellipse
                key={i}
                cx="0"
                cy="-6.6"
                rx="3.4"
                ry="5.6"
                fill={accent}
                transform={`rotate(${i * 60})`}
              />
            ))}
            <circle cx="0" cy="0" r="3.1" fill={center} />
            <circle cx="0" cy="0" r="1.4" fill={accent} opacity="0.55" />
          </g>
        );
      default: // poppy
        return (
          <g transform={`translate(0 ${-h})`}>
            {[0, 72, 144, 216, 288].map((a) => {
              const rad = ((a - 90) * Math.PI) / 180;
              return (
                <circle
                  key={a}
                  cx={Math.cos(rad) * 4.6}
                  cy={Math.sin(rad) * 4.6}
                  r="4.6"
                  fill={accent}
                />
              );
            })}
            <circle cx="0" cy="0" r="5.4" fill={accent} />
            <circle cx="0" cy="0" r="2.9" fill={center} />
          </g>
        );
    }
  })();

  return (
    <g className="plant-art">
      <path
        d={`M0 0 C -2.5 ${-h * 0.35} 2.5 ${-h * 0.7} 0 ${-h}`}
        fill="none"
        stroke={stem}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <g transform={`translate(0.5 ${-h * 0.3}) scale(${leafScale})`}>
        <path d="M0 0 C 6 -8 14 -8 17 -2 C 11 3 4 3 0 0 Z" fill={stem} opacity="0.92" />
      </g>
      <g transform={`translate(-0.5 ${-h * 0.52}) scale(${-leafScale} ${leafScale})`}>
        <path d="M0 0 C 5 -7 12 -7 15 -2 C 10 3 4 3 0 0 Z" fill={stem} opacity="0.72" />
      </g>
      {head}
    </g>
  );
}

interface PlantSpriteProps {
  stage: PlantStage;
  variant: number;
  accent: string;
  size?: number;
  sway?: boolean;
  delay?: number;
  className?: string;
  style?: CSSProperties;
}

/** A standalone plant illustration, sized for cards and details. */
export function PlantSprite({
  stage,
  variant,
  accent,
  size = 48,
  sway = true,
  delay = 0,
  className = '',
  style,
}: PlantSpriteProps) {
  return (
    <svg
      className={`plant-sprite ${className}`}
      width={size}
      height={size * 1.18}
      viewBox="-26 -64 52 72"
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      <g
        className={sway ? 'plant-sway' : undefined}
        style={sway ? { animationDelay: `${delay}s` } : undefined}
      >
        <PlantArt stage={stage} variant={variant} accent={accent} />
      </g>
    </svg>
  );
}
