/** Soft tinted backgrounds with matching ink, for icon tiles and pills. */
export const TONES = {
  primary: 'bg-accent text-primary',
  warning: 'bg-warning-soft text-warning',
  success: 'bg-success-soft text-success',
  danger: 'bg-destructive-soft text-destructive',
  muted: 'bg-muted text-muted-foreground',
} as const;

/** The solid colour of each tone, for small dots beside a label. */
export const DOTS: Record<Tone, string> = {
  primary: 'bg-primary',
  warning: 'bg-warning',
  success: 'bg-success',
  danger: 'bg-destructive',
  muted: 'bg-muted-foreground',
};

export type Tone = keyof typeof TONES;
