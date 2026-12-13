import type { EmailOtpType } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';

import { createSupabaseServerClient } from '@/shared/lib/supabase/server';

const TYPES: EmailOtpType[] = ['email', 'signup'];

/**
 * The link in the "confirm your email" message. Supabase sends either a one-time token
 * (our template) or a code (its default); both sign the person in, then on to their status.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const supabase = await createSupabaseServerClient();
  const tokenHash = params.get('token_hash');
  const type = params.get('type') as EmailOtpType | null;
  const code = params.get('code');

  let confirmed = false;
  if (tokenHash && type && TYPES.includes(type)) {
    confirmed = !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error;
  } else if (code) {
    confirmed = !(await supabase.auth.exchangeCodeForSession(code)).error;
  }
  const target = confirmed ? '/pending' : '/sign-in?error=link';
  return NextResponse.redirect(new URL(target, request.nextUrl.origin));
}
