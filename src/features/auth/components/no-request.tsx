import { PRODUCT_NAME } from '@/shared/lib/brand';
import { WaitingHero } from './waiting-hero';

/** Signed in, but no practice and no request: an account made some other way. */
export function NoRequest() {
  return (
    <WaitingHero
      eyebrow="No request yet"
      pose="think"
      title="This account isn’t linked to a practice"
    >
      <p>
        If you work at a practice already on {PRODUCT_NAME}, ask its owner to add you. To bring a
        new practice, sign out and choose “Request access”.
      </p>
    </WaitingHero>
  );
}
