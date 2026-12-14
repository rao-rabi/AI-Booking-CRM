import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { SignUpForm } from '@/features/auth';
import { demoCredentials, TryDemoButton } from '@/features/demo';
import { Logo } from '@/shared/components/brand/logo';
import { PRODUCT_NAME } from '@/shared/lib/brand';
import { getSessionUser } from '@/shared/lib/security/require-member';
import { turnstileSiteKey } from '@/shared/lib/security/turnstile';

import { JoinPanel } from './join-panel';

export const metadata: Metadata = { title: `Request access · ${PRODUCT_NAME}` };

export default async function SignUpPage() {
  // Someone already signed in has an account: send them to where it stands.
  if (await getSessionUser()) redirect('/pending');
  return (
    <main className="grid min-h-dvh bg-card lg:grid-cols-[1fr_1.15fr]">
      <section className="flex flex-col">
        <header className="bg-sidebar px-6 py-5 lg:hidden">
          <Logo light />
          <p className="mt-3 text-sm text-sidebar-foreground">
            Bring your practice to {PRODUCT_NAME}.
          </p>
        </header>
        <div className="flex flex-1 items-center justify-center px-6 py-10 sm:py-16">
          <div className="w-full max-w-md animate-rise">
            <Logo className="mb-12 hidden lg:inline-flex" />
            <h1 className="text-3xl font-bold tracking-tight">Request access</h1>
            <p className="mt-2 mb-8 text-sm text-muted-foreground">
              Tell us who you are. We review every practice before it goes live.
            </p>
            <SignUpForm siteKey={turnstileSiteKey()} />
            {demoCredentials() ? (
              <div className="mt-6">
                <TryDemoButton label="Not sure yet? Try the demo first" />
              </div>
            ) : null}
            <p className="mt-8 text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link
                href="/sign-in"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </section>
      <JoinPanel />
    </main>
  );
}
