import Image from 'next/image';
import { useId } from 'react';

import { cn } from 'cn';

import { MOLLY_IMAGES, type MollyPose } from './molly-images';
import { Arms, Body, Face, Scarf } from './molly-parts';
import { Extras } from './molly-extras';

type Props = {
  pose: MollyPose;
  /** Leave empty when the text beside her already says it: she is then decorative. */
  label?: string;
  className?: string;
  still?: boolean;
};

/** Molly, the face of Dentora's AI: a friendly molar in a mint scarf. */
export function Molly({ pose, label, className, still = false }: Props) {
  const shade = useId();
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  const image = MOLLY_IMAGES[pose];
  const motion = still ? undefined : 'animate-float';

  if (image) {
    return (
      <span className={cn('inline-block', motion, className)} {...a11y}>
        <Image src={image} alt="" width={320} height={320} className="size-full object-contain" />
      </span>
    );
  }
  return (
    <svg viewBox="-4 -8 168 184" className={cn('overflow-visible', motion, className)} {...a11y}>
      <defs>
        <linearGradient id={shade} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="var(--color-molly)" />
          <stop offset="1" stopColor="var(--color-molly-shade)" />
        </linearGradient>
      </defs>
      <ellipse cx="80" cy="172" rx="34" ry="5" fill="var(--color-molly-line)" opacity="0.25" />
      <Arms pose={pose} />
      <Body shade={shade} />
      <Scarf />
      <Face pose={pose} />
      <Extras pose={pose} />
    </svg>
  );
}
