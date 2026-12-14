import { ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

import { SignInForm } from '@/features/auth';
import { demoCredentials, TryDemoButton } from '@/features/demo';
import { Logo } from '@/shared/components/brand/logo';
import { PRODUCT_NAME } from '@/shared/lib/brand';

import { BrandPanel } from './brand-panel';

export const metadata: Metadata = { title: `Sign in · ${PRODUCT_NAME}` };

const NOTICES: Record<string, string> = {
  link: 'That link has expired or was already used. Sign in to carry on.',
  'demo-busy': 'The demo has had a lot of visits from here. Please try again in an hour.',
  'demo-unavailable': 'The demo practice is not available right now. Please try again later.',
};

type Props = { searchParams: Promise<{ next?: string; error?: string }> };

export default async function SignInPage({ searchParams }: Props) {
  const { next, error } = await searchParams;

  return (
    <main className="grid min-h-dvh bg-card lg:grid-cols-[1fr_1.15fr]">
      <section className="flex flex-col">
        <header className="bg-sidebar px-6 py-5 lg:hidden">
          <Logo light />
          <p className="mt-3 text-sm text-sidebar-foreground">Your front desk, running itself.</p>
        </header>
        <div className="flex flex-1 items-center justify-center px-6 py-10 sm:py-16">
          <div className="w-full max-w-sm">
            <Logo className="mb-12 hidden lg:inline-flex" />
            <h1 className="text-3xl font-bold tracking-tight">Sign in</h1>
            <p className="mt-2 mb-8 text-sm text-muted-foreground">
              Welcome back. Pick up where your team left off.
            </p>
            <SignInForm next={next} notice={error ? NOTICES[error] : undefined} />
            {demoCredentials() ? <DemoChoice /> : null}
            <p className="mt-6 text-sm text-muted-foreground">
              New practice?{' '}
              <Link
                href="/sign-up"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Request access
              </Link>
            </p>
            <p className="mt-8 flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 shrink-0 text-success" aria-hidden="true" />
              Protected by rate limiting and encrypted sessions
            </p>
          </div>
        </div>
      </section>
      <BrandPanel />
    </main>
  );
}

function DemoChoice() {
  return (
    <div className="mt-6 flex flex-col gap-3">
      <p className="flex items-center gap-3 text-xs text-muted-foreground uppercase before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
        or
      </p>
      <TryDemoButton />
      <p className="text-center text-xs text-muted-foreground">
        A sample practice with made-up patients, reset every night.
      </p>
    </div>
  );
}
