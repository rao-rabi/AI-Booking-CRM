'use client';

import { useEffect } from 'react';

import { ASK_MOLLY_EVENT } from '@/shared/lib/ai/ask-molly';

/** Calls back with each question another screen hands to Molly. */
export function useAskMollyEvent(onAsk: (question: string) => void) {
  useEffect(() => {
    const listener = (event: Event) => {
      const question = (event as CustomEvent<unknown>).detail;
      if (typeof question === 'string' && question.trim()) onAsk(question.trim());
    };
    window.addEventListener(ASK_MOLLY_EVENT, listener);
    return () => window.removeEventListener(ASK_MOLLY_EVENT, listener);
  }, [onAsk]);
}
