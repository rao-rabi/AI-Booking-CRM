import Image from 'next/image';

import { cn } from 'cn';

import { MOLLY_IMAGES, type MollyPose } from './molly-images';

type Props = {
  pose: MollyPose;
  /** Leave empty when the text beside her already says it: she is then decorative. */
  label?: string;
  className?: string;
  still?: boolean;
};

/** Molly, the face of Adnexium Dental CRM's AI: a friendly molar in a mint scarf. */
export function Molly({ pose, label, className, still = false }: Props) {
  return (
    <span className={cn('inline-block', !still && 'animate-float', className)}>
      <Image
        src={MOLLY_IMAGES[pose]}
        alt={label ?? ''}
        width={320}
        height={320}
        className="size-full object-contain"
      />
    </span>
  );
}
