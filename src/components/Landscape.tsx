import { useId } from 'react';
import type { Habit, PlannerData, SkyMood, Theme, TileColorKey } from '../types';
import { SKY_PALETTES, type SkyPalette } from '../lib/theme';
import {
  habitAmount,
  habitPct,
  milestoneStatus,
  plantStage,
  type GardenStats,
} from '../lib/garden';
import { PlantArt } from './Plant';

export const MEADOW_ACCENTS: Record<TileColorKey, string> = {
  ocean: '#9fc2ff',
  ember: '#ffb38f',
  iris: '#c3b6ff',
  sage: '#b9e6c8',
  cocoa: '#f4cf95',
  moss: '#d8e68f',
  rose: '#f8b8d2',
  orchid: '#dcb8ff',
  plum: '#e6b8f5',
  ink: '#b4d0f5',
  apricot: '#ffc79a',
  dusk: '#b9c2ff',
  clay: '#ffb0a5',
  berry: '#ffb0d8',
};

const STARS = Array.from({ length: 36 }, (_, i) => ({
  x: 16 + ((i * 197 + 53) % 1170),
  y: 12 + ((i * 71 + 17) % 122),
  r: 0.9 + ((i * 7) % 5) * 0.22,
  d: (i % 7) * 0.55,
}));

const FIREFLIES = [
  { x: 150, y: 286, d: 0 },
  { x: 338, y: 274, d: 1.2 },
  { x: 506, y: 290, d: 2.1 },
  { x: 700, y: 270, d: 0.7 },
  { x: 862, y: 284, d: 1.7 },
  { x: 1042, y: 278, d: 2.6 },
];

const BUTTERFLIES = [
  { x: 214, y: 264, s: 1, c: '#ffd0a0', d: 0 },
  { x: 598, y: 270, s: 0.85, c: '#f6b3d0', d: 1.4 },
  { x: 944, y: 272, s: 0.95, c: '#cbb6f7', d: 2.3 },
];

const FAR_HILL =
  'M0 196 C 120 176 230 178 360 190 C 500 203 610 178 760 180 C 900 182 1010 170 1200 186 L1200 340 L0 340 Z';
const MID_HILL =
  'M0 220 C 130 204 250 206 390 218 C 540 231 680 204 850 210 C 1000 215 1100 226 1200 214 L1200 340 L0 340 Z';
const LAKE =
  'M0 226 C 180 220 360 228 560 225 C 780 222 980 230 1200 222 L1200 258 L0 258 Z';
const MEADOW =
  'M0 254 C 140 238 280 244 430 251 C 600 258 760 240 930 246 C 1050 250 1140 257 1200 248 L1200 340 L0 340 Z';

function Pine({
  x,
  y,
  h,
  fill,
  opacity = 1,
}: {
  x: number;
  y: number;
  h: number;
  fill: string;
  opacity?: number;
}) {
  const w = h * 0.4;
  return (
    <g transform={`translate(${x} ${y})`} fill={fill} opacity={opacity}>
      <rect x={-h * 0.035} y={-h * 0.14} width={h * 0.07} height={h * 0.16} />
      <path
        d={`M0 ${-h} L ${w} ${-h * 0.62} L ${w * 0.55} ${-h * 0.62} L ${w * 1.05} ${-h * 0.3} L ${w * 0.6} ${-h * 0.3} L ${w * 1.2} 0 L ${-w * 1.2} 0 L ${-w * 0.6} ${-h * 0.3} L ${-w * 1.05} ${-h * 0.3} L ${-w * 0.55} ${-h * 0.62} L ${-w} ${-h * 0.62} Z`}
      />
    </g>
  );
}

function Cloud({
  x,
  y,
  s,
  opacity,
  p,
  duration,
  delay,
}: {
  x: number;
  y: number;
  s: number;
  opacity: number;
  p: SkyPalette;
  duration: number;
  delay: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <g className="cloud" style={{ animationDuration: `${duration}s`, animationDelay: `${delay}s` }}>
        <ellipse cx="0" cy="8" rx="46" ry="9" fill={p.cloudShade} opacity="0.55" />
        <ellipse cx="0" cy="0" rx="46" ry="14" fill={p.cloud} />
        <circle cx="-22" cy="-8" r="15" fill={p.cloud} />
        <circle cx="2" cy="-15" r="19" fill={p.cloud} />
        <circle cx="26" cy="-6" r="13" fill={p.cloud} />
      </g>
    </g>
  );
}

function Butterfly({
  x,
  y,
  s,
  color,
  delay,
}: {
  x: number;
  y: number;
  s: number;
  color: string;
  delay: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="butterfly" style={{ animationDelay: `${delay}s` }}>
        <path d="M0 0 C -9 -11 -15 -5 -10 2 C -7 5 -2 3 0 0 Z" fill={color} />
        <path d="M0 0 C 9 -11 15 -5 10 2 C 7 5 2 3 0 0 Z" fill={color} opacity="0.86" />
        <path d="M0 0 C -6 4 -8 9 -4 10 C -1 9 0 4 0 0 Z" fill={color} opacity="0.8" />
        <path d="M0 0 C 6 4 8 9 4 10 C 1 9 0 4 0 0 Z" fill={color} opacity="0.65" />
        <ellipse cx="0" cy="1" rx="1.1" ry="4" fill="#3a2c44" />
      </g>
    </g>
  );
}

function BlossomTree({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M0 0 C -2 -14 2 -24 0 -40"
        stroke="#3a2a4a"
        strokeWidth="4.2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M0 -22 C -8 -26 -12 -32 -14 -38 M0 -28 C 7 -32 12 -36 15 -42"
        stroke="#3a2a4a"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="0" cy="-46" r="15" fill="#f2a9c8" />
      <circle cx="-14" cy="-38" r="11" fill="#e896bd" />
      <circle cx="15" cy="-40" r="12" fill="#f7bfd7" />
      <circle cx="-5" cy="-31" r="9" fill="#f4b3ce" />
      <circle cx="8" cy="-30" r="8" fill="#eaa0c3" />
      <circle cx="-8" cy="-50" r="3" fill="#fde3ee" opacity="0.85" />
      <circle cx="7" cy="-48" r="2.5" fill="#fde3ee" opacity="0.85" />
      <circle cx="38" cy="-8" r="2" fill="#f7bfd7" opacity="0.8" />
      <circle cx="50" cy="0" r="1.6" fill="#f7bfd7" opacity="0.6" />
    </g>
  );
}

function Cabin({ x, y, p, lanterns }: { x: number; y: number; p: SkyPalette; lanterns: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="0" cy="-16" r="32" fill={p.window} opacity="0.15" />
      <rect x="-24" y="-28" width="48" height="29" rx="2" fill={p.cabin} />
      <path d="M-33 -26 L0 -50 L33 -26 Z" fill={p.roof} />
      <rect x="13" y="-47" width="8" height="15" rx="1" fill={p.roof} />
      <rect x="-13" y="-21" width="13" height="13" rx="2" fill={p.window} />
      <rect x="6" y="-20" width="9" height="20" rx="1.5" fill={p.roof} opacity="0.9" />
      <path d="M-13 -14.5 H0 M-6.5 -21 V-8" stroke={p.roof} strokeOpacity="0.45" strokeWidth="1.2" />
      {lanterns && (
        <g className="lantern-lights">
          {[
            [-25, -34],
            [-12, -43],
            [0, -50],
            [12, -43],
            [25, -34],
          ].map(([lx, ly], i) => (
            <g key={i}>
              <circle cx={lx} cy={ly} r="6" fill="#ffd489" opacity="0.22" />
              <circle cx={lx} cy={ly} r="2.3" fill="#ffe4ad" />
            </g>
          ))}
        </g>
      )}
    </g>
  );
}

interface LandscapeProps {
  idPrefix?: string;
  theme: Theme;
  mood: SkyMood;
  habits: Habit[];
  logs: PlannerData['logs'];
  todayStr: string;
  stats: GardenStats;
  className?: string;
}

export function Landscape({
  idPrefix = 'sky',
  theme,
  mood,
  habits,
  logs,
  todayStr,
  stats,
  className = '',
}: LandscapeProps) {
  const auto = useId().replace(/[^a-zA-Z0-9]/g, '');
  const u = `${idPrefix}-${auto}`;
  const p = SKY_PALETTES[theme][mood];
  const unlocks = Object.fromEntries(milestoneStatus(stats).map((m) => [m.id, m.unlocked]));
  const celestialPos = {
    morning: { cx: 822, cy: 122 },
    day: { cx: 826, cy: 76 },
    dusk: { cx: 830, cy: 116 },
    night: { cx: 836, cy: 72 },
  }[mood];

  const n = Math.max(habits.length, 1);
  const plants = habits.map((habit, i) => {
    const t = habits.length === 0 ? 0.5 : (i + 0.5) / n;
    const x = 66 + t * 1068;
    const y = i % 2 === 0 ? 293 : 305;
    const amount = habitAmount(logs, habit.id, todayStr);
    const stage = plantStage(habitPct(habit, amount));
    return { habit, x, y, stage };
  });

  const cloudOpacity = mood === 'night' ? 0.5 : 0.82;

  return (
    <svg
      className={`landscape ${className}`}
      viewBox="0 0 1200 340"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="An illustrated evening meadow with a plant for each habit, hills, pine trees and a little cabin"
    >
      <defs>
        <linearGradient id={`${u}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sky[0]} />
          <stop offset="0.26" stopColor={p.sky[1]} />
          <stop offset="0.5" stopColor={p.sky[2]} />
          <stop offset="0.72" stopColor={p.sky[3]} />
          <stop offset="1" stopColor={p.sky[4]} />
        </linearGradient>
        <radialGradient id={`${u}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.62" />
          <stop offset="0.45" stopColor={p.glow} stopOpacity="0.22" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${u}-hill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.hillFar} />
          <stop offset="1" stopColor={p.hillMid} />
        </linearGradient>
        <linearGradient id={`${u}-lake`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.lakeTop} />
          <stop offset="1" stopColor={p.lakeBottom} />
        </linearGradient>
        <linearGradient id={`${u}-meadow`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.meadowTop} />
          <stop offset="1" stopColor={p.meadowBottom} />
        </linearGradient>
      </defs>

      {/* sky */}
      <rect width="1200" height="340" fill={`url(#${u}-sky)`} />

      {/* stars */}
      {p.starOpacity > 0 && (
        <g style={{ opacity: p.starOpacity }}>
          {STARS.map((s, i) => (
            <circle
              key={i}
              className="star"
              cx={s.x}
              cy={s.y}
              r={s.r}
              fill="#fff4e2"
              style={{ animationDelay: `${s.d}s` }}
            />
          ))}
        </g>
      )}

      {/* celestial body */}
      <circle cx={celestialPos.cx} cy={celestialPos.cy} r={mood === 'dusk' ? 128 : 96} fill={`url(#${u}-glow)`} />
      {mood === 'night' ? (
        <g transform={`translate(${celestialPos.cx} ${celestialPos.cy})`}>
          <circle r="17" fill={p.celestial} />
          <circle cx="7.5" cy="-5" r="14.5" fill={p.sky[1]} />
        </g>
      ) : (
        <g transform={`translate(${celestialPos.cx} ${celestialPos.cy})`}>
          <circle r={mood === 'dusk' ? 21 : 18} fill={p.celestial} />
          <circle r={mood === 'dusk' ? 21 : 18} fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.5" />
        </g>
      )}

      {/* birds */}
      {mood !== 'night' && (
        <g stroke={p.tree} strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.55">
          <g className="bird" style={{ animationDelay: '0s' }}>
            <path d="M 640 78 q 5 -5 10 0 q 5 -5 10 0" />
          </g>
          <g className="bird" style={{ animationDelay: '1.3s' }}>
            <path d="M 676 92 q 4 -4 8 0 q 4 -4 8 0" />
          </g>
        </g>
      )}

      {/* clouds */}
      <Cloud x={196} y={148} s={1.05} opacity={cloudOpacity} p={p} duration={17} delay={-2} />
      <Cloud x={690} y={118} s={0.82} opacity={cloudOpacity} p={p} duration={21} delay={-8} />
      <Cloud x={1010} y={152} s={0.66} opacity={cloudOpacity * 0.9} p={p} duration={19} delay={-5} />
      <Cloud x={430} y={92} s={0.46} opacity={cloudOpacity * 0.75} p={p} duration={24} delay={-11} />

      {/* hills & lake */}
      <path d={FAR_HILL} fill={`url(#${u}-hill)`} />
      <path d={MID_HILL} fill={p.hillNear} opacity="0.92" />
      <path d={LAKE} fill={`url(#${u}-lake)`} />
      <g stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.6" strokeLinecap="round">
        <path d="M 170 236 H 262" />
        <path d="M 470 240 H 590" />
        <path d="M 760 234 H 830" />
        <path d="M 980 240 H 1060" />
      </g>

      {/* meadow */}
      <path d={MEADOW} fill={`url(#${u}-meadow)`} />

      {/* grass texture */}
      <g stroke={p.meadowTop} strokeWidth="2" strokeLinecap="round" opacity="0.55">
        <path d="M 120 322 q 2 -7 5 -10 M 132 324 q 0 -6 -3 -10" />
        <path d="M 420 328 q 2 -7 5 -10 M 432 330 q 0 -6 -3 -10" />
        <path d="M 720 322 q 2 -7 5 -10 M 732 324 q 0 -6 -3 -10" />
        <path d="M 1010 328 q 2 -7 5 -10 M 1022 330 q 0 -6 -3 -10" />
      </g>

      {/* pines & cabin */}
      <Pine x={48} y={256} h={30} fill={p.tree} opacity={0.85} />
      <Pine x={84} y={252} h={42} fill={p.tree} />
      <Pine x={122} y={251} h={34} fill={p.tree} opacity={0.95} />
      <Pine x={162} y={255} h={26} fill={p.tree} opacity={0.82} />
      <Pine x={892} y={252} h={30} fill={p.tree} opacity={0.85} />
      <Pine x={924} y={249} h={40} fill={p.tree} />
      <Pine x={958} y={251} h={28} fill={p.tree} opacity={0.9} />
      <Cabin x={1024} y={254} p={p} lanterns={Boolean(unlocks.lanterns)} />
      {unlocks['blossom-tree'] && <BlossomTree x={268} y={252} />}

      {/* butterflies & fireflies */}
      {unlocks.butterflies &&
        BUTTERFLIES.map((b, i) => (
          <Butterfly key={i} x={b.x} y={b.y} s={b.s} color={b.c} delay={b.d} />
        ))}
      {unlocks.fireflies &&
        FIREFLIES.map((f, i) => (
          <g key={i} transform={`translate(${f.x} ${f.y})`}>
            <g className="firefly" style={{ animationDelay: `${f.d}s`, animationDuration: `${4.5 + (i % 3)}s` }}>
              <circle r="6" fill="#ffe6a0" opacity="0.22" />
              <circle r="2" fill="#ffe9ad" />
            </g>
          </g>
        ))}

      {/* one plant per habit */}
      {plants.map(({ habit, x, y, stage }, i) => (
        <g key={habit.id} transform={`translate(${x} ${y})`}>
          <g
            className="plant-sway"
            style={{
              animationDelay: `${(i % 5) * -0.7}s`,
              animationDuration: `${4.6 + (i % 3) * 0.6}s`,
            }}
          >
            <ellipse cx="0" cy="1" rx="9" ry="2.4" fill="#000000" opacity="0.16" />
            <PlantArt
              stage={stage}
              variant={habit.flower}
              accent={MEADOW_ACCENTS[habit.color]}
              stem={theme === 'plum' ? '#84c7a0' : '#2f6b55'}
            />
          </g>
        </g>
      ))}
    </svg>
  );
}
