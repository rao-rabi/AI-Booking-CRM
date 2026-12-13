'use client';

import { type KeyboardEvent, useState } from 'react';

/** Arrow keys move through a list of results, wrapping at the ends; Enter chooses. */
export function useActiveIndex(count: number, onChoose: (index: number) => void) {
  const [active, setActive] = useState(0);
  // A shorter list after typing must not leave the highlight past its end.
  const current = count === 0 ? -1 : Math.min(active, count - 1);

  const onKeyDown = (event: KeyboardEvent) => {
    if (count === 0) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((current + step + count) % count);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      onChoose(current);
    }
  };

  return { active: current, setActive, onKeyDown };
}
