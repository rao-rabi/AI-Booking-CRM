type BookResult = { ok: true } | { ok: false; message: string };

export type FillGapDeps = {
  /** Books through the Diary's own rules: clashes, opening hours and idempotency. */
  book: () => Promise<BookResult>;
  markBooked: () => Promise<boolean>;
};

/** Books a waiting patient into a freed slot, and only then takes them off the list. */
export async function fillGap(deps: FillGapDeps): Promise<BookResult> {
  const booked = await deps.book();
  if (!booked.ok) return booked;
  await deps.markBooked();
  return booked;
}
