'use server';

import { confirmPublicBooking } from '@/features/bookings';

import { confirmTokenPattern, hashConfirmToken } from '../data/confirm-token';

export type ConfirmState = 'waiting' | 'confirmed' | 'expired';

/**
 * Confirms the booking a link belongs to. It runs on a button press, not on opening the
 * link, because email scanners open links. Unknown, used or expired links all say no.
 */
export async function confirmBookingAction(_: ConfirmState, form: FormData): Promise<ConfirmState> {
  const token = form.get('token');
  if (typeof token !== 'string' || !confirmTokenPattern.test(token)) return 'expired';
  return (await confirmPublicBooking(hashConfirmToken(token))) ? 'confirmed' : 'expired';
}
