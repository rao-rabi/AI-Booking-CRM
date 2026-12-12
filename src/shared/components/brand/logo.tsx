import { cn } from 'cn';

export const PRODUCT_NAME = 'Dentora';

function LogoMark({ light }: { light?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="size-8">
      <circle cx="16" cy="16" r="16" className={light ? 'fill-brand-highlight' : 'fill-primary'} />
      <path
        d="M11.2 9.2c-2 0-3.2 1.7-3.2 4 0 3.1 1.5 4.2 2.1 7.8.3 1.4.8 2.1 1.6 2.1 1.2 0 1.4-1.9 1.8-3.6.4-1.3.8-1.9 2.5-1.9s2.1.6 2.5 1.9c.4 1.7.6 3.6 1.8 3.6.8 0 1.3-.7 1.6-2.1.6-3.6 2.1-4.7 2.1-7.8 0-2.3-1.2-4-3.2-4-1.7 0-2.6 1-4.8 1s-3.1-1-4.8-1Z"
        className={light ? 'fill-sidebar' : 'fill-white'}
      />
      <circle
        cx="22.5"
        cy="8.5"
        r="2.5"
        className={light ? 'fill-white' : 'fill-brand-highlight'}
      />
    </svg>
  );
}

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark light={light} />
      <span
        className={cn('text-lg font-bold tracking-tight', light ? 'text-white' : 'text-foreground')}
      >
        {PRODUCT_NAME}
      </span>
    </span>
  );
}
