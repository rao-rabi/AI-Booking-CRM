const WIDTH = 96;
const HEIGHT = 28;

/** The polyline for values scaled into the sparkline box, with a 2px inset so the stroke fits. */
export function sparkPath(values: number[]): string {
  if (values.length < 2) return '';
  const max = Math.max(...values, 1);
  const step = (WIDTH - 4) / (values.length - 1);
  return values
    .map(
      (value, i) =>
        `${(2 + i * step).toFixed(1)},${(HEIGHT - 2 - (value / max) * (HEIGHT - 4)).toFixed(1)}`,
    )
    .join(' ');
}

/** A trend at a glance. Decorative: the tile states the figure and its change in words. */
export function Sparkline({ values }: { values: number[] }) {
  const points = sparkPath(values);
  if (!points) return null;
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="h-7 w-full overflow-visible sm:w-24"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <polyline
        points={points}
        fill="none"
        stroke="var(--color-primary)"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
