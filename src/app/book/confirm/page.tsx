import type { Metadata } from 'next';

import { ConfirmResult } from '@/features/public-booking';

type Props = { searchParams: Promise<{ token?: string | string[] }> };

export const metadata: Metadata = { title: 'Confirm your appointment' };

export default async function ConfirmPage({ searchParams }: Props) {
  const { token } = await searchParams;
  return <ConfirmResult token={typeof token === 'string' ? token : ''} />;
}
