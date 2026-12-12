'use client';

import { type PointerEvent, useCallback } from 'react';

const MAX_DEGREES = 8;

/**
 * A light 3D tilt that follows the pointer. Only CSS variables change, so it costs no
 * layout. Touch screens and reduced-motion users get a flat card.
 */
export function useTilt() {
  const onPointerMove = useCallback((event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    event.currentTarget.style.setProperty('--tilt-x', `${(-y * MAX_DEGREES).toFixed(2)}deg`);
    event.currentTarget.style.setProperty('--tilt-y', `${(x * MAX_DEGREES).toFixed(2)}deg`);
  }, []);
  const onPointerLeave = useCallback((event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty('--tilt-x', '0deg');
    event.currentTarget.style.setProperty('--tilt-y', '0deg');
  }, []);
  return { onPointerMove, onPointerLeave };
}

/** Classes that turn the variables into a transform. */
export const TILT_CLASSES =
  'transition-transform duration-200 ease-out [transform:perspective(900px)_rotateX(var(--tilt-x,0deg))_rotateY(var(--tilt-y,0deg))] [transform-style:preserve-3d]';
