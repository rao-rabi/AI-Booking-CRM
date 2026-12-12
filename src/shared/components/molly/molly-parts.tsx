import type { MollyPose } from './molly-images';

const BODY =
  'M40 30C40 12 62 8 80 20C98 8 120 12 120 30C124 60 118 84 112 100C108 120 104 150 96 162C92 168 86 164 85 156C83 140 82 126 80 122C78 126 77 140 75 156C74 164 68 168 64 162C56 150 52 120 48 100C42 84 36 60 40 30Z';

const ARMS: Record<MollyPose, [string, string]> = {
  wave: ['M47 92Q37 104 39 116', 'M113 88Q130 72 134 52'],
  point: ['M47 92Q37 104 39 116', 'M113 90Q132 90 148 82'],
  think: ['M47 92Q37 104 39 116', 'M113 92Q106 102 94 90'],
  celebrate: ['M47 88Q31 72 27 54', 'M113 88Q129 72 133 54'],
  sleep: ['M47 94Q40 108 46 118', 'M113 94Q120 108 114 118'],
};

export function Body({ shade }: { shade: string }) {
  return (
    <>
      <path d={BODY} fill={`url(#${shade})`} stroke="var(--color-molly-line)" strokeWidth="2.5" />
      <path
        d="M52 36Q56 22 70 22"
        fill="none"
        stroke="var(--color-molly)"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.9"
      />
    </>
  );
}

export function Arms({ pose }: { pose: MollyPose }) {
  const [left, right] = ARMS[pose];
  const arm = {
    fill: 'none',
    stroke: 'var(--color-molly-line)',
    strokeWidth: 9,
    strokeLinecap: 'round' as const,
  };
  return (
    <>
      <path d={left} {...arm} />
      <path
        d={right}
        {...arm}
        className={
          pose === 'wave' ? 'origin-bottom-left animate-wave [transform-box:fill-box]' : undefined
        }
      />
    </>
  );
}

export function Face({ pose }: { pose: MollyPose }) {
  const eye = (x: number) =>
    pose === 'celebrate' ? (
      <path
        key={x}
        d={`M${x - 6} 64Q${x} 55 ${x + 6} 64`}
        fill="none"
        stroke="var(--color-molly-eye)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    ) : pose === 'sleep' ? (
      <path
        key={x}
        d={`M${x - 6} 61Q${x} 67 ${x + 6} 61`}
        fill="none"
        stroke="var(--color-molly-eye)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    ) : (
      <g key={x} transform={pose === 'think' ? 'translate(2 -3)' : undefined}>
        <ellipse cx={x} cy="62" rx="6.5" ry="8.5" fill="var(--color-molly-eye)" />
        <circle cx={x + 2} cy="58.5" r="2.4" fill="var(--color-molly)" />
      </g>
    );
  return (
    <>
      {[66, 94].map(eye)}
      <ellipse cx="56" cy="77" rx="6" ry="3.5" fill="var(--color-molly-cheek)" />
      <ellipse cx="104" cy="77" rx="6" ry="3.5" fill="var(--color-molly-cheek)" />
      <path
        d={pose === 'sleep' ? 'M75 82Q80 85 85 82' : 'M71 80Q80 90 89 80'}
        fill="none"
        stroke="var(--color-molly-eye)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  );
}

export function Scarf() {
  return (
    <>
      <path d="M47 94Q80 108 113 94L112 104Q80 118 48 104Z" fill="var(--color-brand-highlight)" />
      <path d="M96 106L104 128L94 126L90 108Z" fill="var(--color-brand-highlight)" />
    </>
  );
}
