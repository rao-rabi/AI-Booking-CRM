import type { MollyPose } from './molly-images';

const SPARKLE = 'M0-7L2-2L7 0L2 2L0 7L-2 2L-7 0L-2-2Z';
const SPARKLES = [
  [128, 22, 1],
  [146, 40, 0.7],
  [138, 6, 0.5],
] as const;
const BUBBLES = [
  [124, 38, 4],
  [136, 24, 5.5],
  [150, 8, 7],
] as const;

/** The little extras that tell the poses apart: sparkles, confetti, sleep bubbles. */
export function Extras({ pose }: { pose: MollyPose }) {
  if (pose === 'think') {
    return (
      <g fill="var(--color-ai)">
        {SPARKLES.map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            <path
              d={SPARKLE}
              className="origin-center animate-twinkle [transform-box:fill-box]"
              style={{ animationDelay: `${i * 300}ms` }}
            />
          </g>
        ))}
      </g>
    );
  }
  if (pose === 'celebrate') {
    const bits = [
      [20, 30, 'var(--color-brand-highlight)'],
      [140, 24, 'var(--color-ai)'],
      [10, 70, 'var(--color-primary)'],
      [150, 66, 'var(--color-brand-highlight)'],
      [34, 8, 'var(--color-ai)'],
      [124, 4, 'var(--color-primary)'],
    ] as const;
    return (
      <g>
        {bits.map(([x, y, fill], i) => (
          <rect
            key={i}
            x={x}
            y={y}
            width="7"
            height="7"
            rx="2"
            fill={fill}
            transform={`rotate(${i * 37} ${x} ${y})`}
            className="animate-twinkle"
            style={{ animationDelay: `${i * 200}ms` }}
          />
        ))}
      </g>
    );
  }
  if (pose === 'sleep') {
    return (
      <g fill="var(--color-molly-line)">
        {BUBBLES.map(([x, y, r], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={r}
            opacity="0.6"
            className="animate-twinkle"
            style={{ animationDelay: `${i * 400}ms` }}
          />
        ))}
      </g>
    );
  }
  return null;
}
