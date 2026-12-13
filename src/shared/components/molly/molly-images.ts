export type MollyPose = 'wave' | 'think' | 'celebrate' | 'sleep' | 'point';

/** The rendered character, per pose, under public/images/molly. */
export const MOLLY_IMAGES: Record<MollyPose, string> = {
  wave: '/images/molly/wave.webp',
  think: '/images/molly/think.webp',
  celebrate: '/images/molly/celebrate.webp',
  sleep: '/images/molly/sleep.webp',
  point: '/images/molly/point.webp',
};
