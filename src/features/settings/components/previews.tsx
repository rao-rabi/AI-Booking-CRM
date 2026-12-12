import { cn } from 'cn';

import type { Accent, Density, Theme } from '../data/appearance';

const SCREENS = {
  light: {
    page: 'bg-white',
    side: 'bg-sidebar',
    card: 'border-black/10 bg-white',
    ink: 'bg-black',
  },
  dark: {
    page: 'bg-black',
    side: 'bg-sidebar',
    card: 'border-white/10 bg-sidebar-active',
    ink: 'bg-white',
  },
};

/**
 * A tiny screen in fixed colours: page tokens resolve once for the whole document, so a
 * preview cannot borrow the other theme's tokens.
 */
function MiniScreen({ theme, className }: { theme: 'light' | 'dark'; className?: string }) {
  const look = SCREENS[theme];
  return (
    <div className={cn('flex h-14 gap-1.5 p-1.5', look.page, className)}>
      <div className={cn('w-3 rounded-sm', look.side)} />
      <div className={cn('flex flex-1 flex-col gap-1 rounded-sm border p-1', look.card)}>
        <div className={cn('h-1.5 w-2/3 rounded-full opacity-70', look.ink)} />
        <div className={cn('h-1.5 w-1/2 rounded-full opacity-30', look.ink)} />
        <div className="mt-auto h-2 w-6 rounded-sm bg-primary" />
      </div>
    </div>
  );
}

const frame = 'overflow-hidden rounded-md border';

export const THEME_OPTIONS: { value: Theme; label: string; preview: React.ReactNode }[] = [
  { value: 'light', label: 'Light', preview: <MiniScreen theme="light" className={frame} /> },
  { value: 'dark', label: 'Dark', preview: <MiniScreen theme="dark" className={frame} /> },
  {
    value: 'system',
    label: 'Match my device',
    preview: (
      <div className={cn(frame, 'grid grid-cols-2')}>
        <MiniScreen theme="light" />
        <MiniScreen theme="dark" />
      </div>
    ),
  },
];

function Rows({ gap }: { gap: string }) {
  return (
    <div className={cn(frame, 'flex h-14 flex-col justify-center bg-card px-2', gap)}>
      {[0, 1, 2].map((row) => (
        <div key={row} className="h-1.5 rounded-full bg-muted-foreground/40" />
      ))}
    </div>
  );
}

export const DENSITY_OPTIONS: {
  value: Density;
  label: string;
  hint: string;
  preview: React.ReactNode;
}[] = [
  { value: 'comfortable', label: 'Comfortable', hint: 'Roomy', preview: <Rows gap="gap-3" /> },
  {
    value: 'compact',
    label: 'Compact',
    hint: 'More on screen, on large displays',
    preview: <Rows gap="gap-1.5" />,
  },
];

const ACCENT_LABELS: Record<Accent, string> = {
  teal: 'Teal',
  blue: 'Blue',
  indigo: 'Indigo',
  rose: 'Rose',
  amber: 'Amber',
  slate: 'Slate',
};

export const ACCENT_OPTIONS = (Object.keys(ACCENT_LABELS) as Accent[]).map((accent) => ({
  value: accent,
  label: ACCENT_LABELS[accent],
  preview: (
    <div data-accent={accent} className="flex h-8 items-center gap-1.5">
      <span className="size-6 rounded-full bg-primary" />
      <span className="h-6 flex-1 rounded-md bg-accent" />
    </div>
  ),
}));
