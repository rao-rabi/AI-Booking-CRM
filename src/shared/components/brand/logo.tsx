import { cn } from 'cn';

import { BRAND_DESCRIPTOR, BRAND_NAME } from '@/shared/lib/brand';

function LogoMark({ light }: { light?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="size-8 shrink-0">
      <rect
        width="32"
        height="32"
        rx="10"
        className={light ? 'fill-sidebar-active' : 'fill-accent'}
      />
      <path
        d="M10.5 6.5c2.1 0 3.4 1.2 5.5 1.2s3.4-1.2 5.5-1.2c3.3 0 5.2 2.4 5.2 5.9 0 2.5-1.1 4.1-2 6.3-.7 1.7-1 3.6-1.8 5.2-.5 1.1-1.3 1.6-2.2 1.6-1 0-1.8-.7-2.2-1.8L16.8 19a.85.85 0 0 0-1.6 0l-1.7 4.7c-.4 1.1-1.2 1.8-2.2 1.8-.9 0-1.7-.5-2.2-1.6-.8-1.6-1.1-3.5-1.8-5.2-.9-2.2-2-3.8-2-6.3 0-3.5 1.9-5.9 5.2-5.9ZM16 9.5c.65 2 1.35 2.7 3.35 3.35-2 .65-2.7 1.35-3.35 3.35-.65-2-1.35-2.7-3.35-3.35 2-.65 2.7-1.35 3.35-3.35Z"
        fillRule="evenodd"
        className={light ? 'fill-brand-highlight' : 'fill-primary'}
      />
    </svg>
  );
}

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark light={light} />
      <span className={cn('grid gap-1', light ? 'text-white' : 'text-foreground')}>
        <span className="text-lg leading-none font-bold tracking-tight">{BRAND_NAME}</span>
        <span className="text-[10px] leading-none font-semibold tracking-widest uppercase">
          {BRAND_DESCRIPTOR}
        </span>
      </span>
    </span>
  );
}
