export type PartOfDay = 'any' | 'morning' | 'afternoon';

/** A slot freed by a cancellation that nobody has taken since. */
export type Gap = {
  bookingId: string;
  staffId: string;
  staffName: string;
  startsAt: Date;
  endsAt: Date;
  /** Minutes after local midnight, in the practice's time zone. */
  startMinute: number;
};

export type WaitlistEntry = {
  id: string;
  customerId: string;
  name: string;
  phone: string | null;
  serviceId: string;
  serviceName: string;
  durationMin: number;
  bufferMin: number;
  staffId: string | null;
  staffName: string | null;
  partOfDay: PartOfDay;
  note: string;
  createdAt: Date;
};
