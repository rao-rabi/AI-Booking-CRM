import { cn } from 'cn';

export const PRODUCT_NAME = 'Dentora';

function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('size-8', className)}>
      <rect width="32" height="32" rx="9" fill="currentColor" />
      <path
        d="M10.5 9.5c-2.2 0-3.5 1.9-3.5 4.4 0 3.4 1.6 4.6 2.3 8.6.3 1.5.9 2.3 1.7 2.3 1.3 0 1.5-2.1 2-4 .4-1.4.9-2.1 3-2.1s2.6.7 3 2.1c.5 1.9.7 4 2 4 .8 0 1.4-.8 1.7-2.3.7-4 2.3-5.2 2.3-8.6 0-2.5-1.3-4.4-3.5-4.4-1.9 0-2.9 1.1-5.5 1.1s-3.6-1.1-5.5-1.1Z"
        fill="white"
      />
    </svg>
  );
}

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark className={light ? 'text-white/20' : 'text-primary'} />
      <span
        className={cn(
          'text-lg font-semibold tracking-tight',
          light ? 'text-white' : 'text-foreground',
        )}
      >
        {PRODUCT_NAME}
      </span>
    </span>
  );
}
