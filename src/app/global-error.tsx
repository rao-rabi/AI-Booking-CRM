'use client';

import { ErrorState } from '@/shared/components/error-state';

import './globals.css';

// Only when the root layout itself fails, so it brings its own html and body.
export default function GlobalError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en-GB" data-theme="system">
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <ErrorState {...props} home="/" />
      </body>
    </html>
  );
}
