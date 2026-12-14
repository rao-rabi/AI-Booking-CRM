'use client';

import { ErrorState } from '@/shared/components/error-state';

export default function AppError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorState {...props} />;
}
