import { CopyLink } from '@/shared/components/copy-link';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';

type Props = { slug: string | null; enabled: boolean; url: string | null; disabled: boolean };

/** Whether patients can book online, and the address of the booking page. */
export function BookingFields({ slug, enabled, url, disabled }: Props) {
  return (
    <>
      <fieldset disabled={disabled} className="flex flex-col gap-3 border-t pt-6">
        <legend className="mb-3 font-medium">Online booking</legend>
        <label className="flex min-h-10 items-center gap-3 text-sm">
          <input
            type="checkbox"
            name="bookingEnabled"
            defaultChecked={enabled}
            className="size-5 accent-primary"
          />
          Let patients book appointments online
        </label>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="slug">Booking page address</Label>
          <div className="flex items-center rounded-md border border-input focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50">
            <span className="pl-3 text-sm text-muted-foreground" aria-hidden="true">
              /book/
            </span>
            <Input
              id="slug"
              name="slug"
              required
              minLength={3}
              maxLength={40}
              defaultValue={slug ?? ''}
              placeholder="your-practice"
              aria-describedby="slug-hint"
              className="h-10 border-0 pl-0.5 shadow-none focus-visible:ring-0"
            />
          </div>
          <p id="slug-hint" className="text-xs text-muted-foreground">
            Lower-case letters, numbers and hyphens. Changing it breaks links you have already
            shared.
          </p>
        </div>
      </fieldset>
      {/* Outside the fieldset so staff who can't edit settings can still copy it. */}
      {url ? (
        <div className="flex flex-col gap-1.5">
          <p className="text-sm font-medium">Your booking link</p>
          <CopyLink url={url} label="Booking link" />
          <p className="text-xs text-muted-foreground">
            Share it on your website, Google profile, social media and email signature.
          </p>
        </div>
      ) : null}
    </>
  );
}
