'use client';

import { setNonce } from 'get-nonce';
import { useEffect } from 'react';

/**
 * Radix menus and dialogs inject a <style> tag. Giving them the page's CSP nonce
 * keeps the strict policy (no 'unsafe-inline' styles) without breaking them.
 * The nonce is read from the document's own scripts: after a client-side
 * navigation the server renders with a new nonce, but the browser still
 * enforces the one the page was loaded with.
 */
export function StyleNonce() {
  useEffect(() => {
    const nonce = document.querySelector<HTMLScriptElement>('script[nonce]')?.nonce;
    if (nonce) setNonce(nonce);
  }, []);
  return null;
}
