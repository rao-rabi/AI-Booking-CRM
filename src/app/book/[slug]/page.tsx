import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { BookingPage, getBookingPage } from '@/features/public-booking';

type Props = { params: Promise<{ slug: string }> };

export const metadata: Metadata = { title: 'Book an appointment' };

export default async function PublicBookingPage({ params }: Props) {
  const data = await getBookingPage((await params).slug);
  if (!data) notFound();
  return <BookingPage {...data} />;
}
