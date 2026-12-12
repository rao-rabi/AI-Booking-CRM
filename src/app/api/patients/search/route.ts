import { NextResponse } from 'next/server';

import { searchPatientsForMember } from '@/features/bookings';

// A GET, so typing in the search box counts against the read limit, not the write limit.
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get('q');
  const patients = await searchPatientsForMember(query);
  if (!patients) {
    return NextResponse.json({ error: 'Search text is too long.' }, { status: 400 });
  }
  return NextResponse.json({ patients }, { headers: { 'Cache-Control': 'private, no-store' } });
}
