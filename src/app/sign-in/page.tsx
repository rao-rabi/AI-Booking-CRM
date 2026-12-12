import { ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';

import { SignInForm } from '@/features/auth';
import { Logo, PRODUCT_NAME } from '@/shared/components/brand/logo';

import { BrandPanel } from './brand-panel';

export const metadata: Metadata = { title: `Sign in · ${PRODUCT_NAME}` };

const NOTICES: Record<string, string> = {
  'no-workspace': 'This account is not a member of any practice.',
};

type Props = { searchParams: Promise<{ next?: string; error?: string }> };

export default async function SignInPage({ searchParams }: Props) {
  const { next, error } = await searchParams;

  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <BrandPanel />
      <section className="flex items-center justify-center bg-card px-6 py-12">
        <div className="w-full max-w-sm">
          <Logo className="mb-10 lg:hidden" />
          <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
          <p className="mt-1.5 mb-8 text-sm text-muted-foreground">Sign in to your practice.</p>
          <SignInForm next={next} notice={error ? NOTICES[error] : undefined} />
          <p className="mt-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-success" aria-hidden="true" />
            Protected by rate limiting and encrypted sessions
          </p>
        </div>
      </section>
    </main>
  );
}
