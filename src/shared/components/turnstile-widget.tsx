'use client';

import { useEffect, useRef } from 'react';

type Turnstile = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT;
    script.async = true;
    // The page's CSP only runs scripts carrying its nonce.
    script.nonce = document.querySelector<HTMLScriptElement>('script[nonce]')?.nonce ?? '';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Turnstile did not load.'));
    document.head.append(script);
  });
}

/** Cloudflare's bot check. The token it hands back goes with the booking request. */
export function TurnstileWidget({
  siteKey,
  onToken,
}: {
  siteKey: string;
  onToken: (token: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let widget: string | undefined;
    let live = true;
    loadScript().then(
      () => {
        if (live && box.current && window.turnstile) {
          widget = window.turnstile.render(box.current, {
            sitekey: siteKey,
            callback: onToken,
            'expired-callback': () => onToken(''),
          });
        }
      },
      // Without the check the server refuses the request and says why; nothing to do here.
      () => undefined,
    );
    return () => {
      live = false;
      if (widget) window.turnstile?.remove(widget);
    };
  }, [siteKey, onToken]);
  return <div ref={box} className="min-h-16" />;
}
