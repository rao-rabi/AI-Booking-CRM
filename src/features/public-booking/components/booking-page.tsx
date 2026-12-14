import { PRODUCT_NAME } from '@/shared/lib/brand';
import type { BookingPageData } from '../api/get-booking-page';
import { BookingFlow } from './booking-flow';
import { Hero } from './hero';
import { MessagePractice } from './message-practice';

/** The practice's public booking page: hero, then the booking card overlapping it. */
export function BookingPage(data: BookingPageData) {
  return (
    <div className="min-h-dvh bg-background pb-16">
      <Hero practice={data.practice} />
      <main className="px-3 sm:px-6">
        <BookingFlow {...data} />
        <MessagePractice
          slug={data.slug}
          siteKey={data.siteKey}
          practiceName={data.practice.name}
        />
      </main>
      <footer className="mx-auto mt-10 max-w-6xl px-5 text-center text-xs text-muted-foreground">
        {data.practice.name} · Booking by {PRODUCT_NAME} · Appointment messages only; reply STOP to
        opt out of anything else.
      </footer>
    </div>
  );
}
