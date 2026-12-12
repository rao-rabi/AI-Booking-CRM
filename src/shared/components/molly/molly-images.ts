export type MollyPose = 'wave' | 'think' | 'celebrate' | 'sleep' | 'point';

/**
 * The rendered character, per pose. Until a file is added under public/images/molly,
 * the drawn placeholder is used; set the path here once the PNG is in place.
 */
export const MOLLY_IMAGES: Record<MollyPose, string | null> = {
  wave: '/images/molly/wave.webp',
  think: null,
  celebrate: null,
  sleep: null,
  point: null,
};
