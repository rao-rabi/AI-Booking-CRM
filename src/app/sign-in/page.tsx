import type { Metadata } from 'next';

import { SignInForm } from '@/features/auth';

export const metadata: Metadata = { title: 'Sign in · Stub' };

const NOTICES: Record<string, string> = {
  'no-workspace': 'This account is not a member of any practice.',
};

type Props = { searchParams: Promise<{ next?: string; error?: string }> };

export default async function SignInPage({ searchParams }: Props) {
  const { next, error } = await searchParams;

  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-5xl text-ink">Stub</h1>
        <p className="mt-2 mb-10 text-pencil">The front desk, kept like a ledger.</p>
        <div className="rounded-sm border border-rule bg-card p-8">
          <SignInForm next={next} notice={error ? NOTICES[error] : undefined} />
        </div>
      </div>
    </main>
  );
}
