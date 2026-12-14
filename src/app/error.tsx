'use client';

import { ErrorState } from '@/shared/components/error-state';

export default function RootError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-dvh bg-background">
      <ErrorState {...props} home="/" />
    </main>
  );
}
