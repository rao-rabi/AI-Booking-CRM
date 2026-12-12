import type { WeeklyHours } from '@/shared/lib/db/schema/columns';
import { addMinutes, weekdayOf, zonedTime } from '@/shared/lib/time/zoned';

const SLOT_STEP_MIN = 15;

type Interval = { startsAt: Date; endsAt: Date };
export type BusyBooking = Interval & { staffId: string; bufferMin: number };
type StaffHours = { id: string; workingHours: WeeklyHours };
export type ServiceLength = { durationMin: number; bufferMin: number };

export type Schedule = {
  timeZone: string;
  openingHours: WeeklyHours;
  staff: StaffHours[];
  bookings: BusyBooking[];
};

export type Slot = Interval & { staffId: string };

const overlaps = (a: Interval, b: Interval) => a.startsAt < b.endsAt && b.startsAt < a.endsAt;

/** When a staff member can see patients on a date: their hours inside the practice's hours. */
export function workingWindows(schedule: Schedule, staff: StaffHours, date: string): Interval[] {
  const day = weekdayOf(date);
  const at = (time: string) => zonedTime(date, time, schedule.timeZone);
  const windows: Interval[] = [];
  for (const open of schedule.openingHours[day] ?? []) {
    for (const shift of staff.workingHours[day] ?? []) {
      const startsAt = at(open.opens > shift.opens ? open.opens : shift.opens);
      const endsAt = at(open.closes < shift.closes ? open.closes : shift.closes);
      if (startsAt < endsAt) windows.push({ startsAt, endsAt });
    }
  }
  return windows;
}

/** A booking holds its time plus the service's clean-up buffer after it. */
export function isClear(schedule: Schedule, slot: Slot, service: ServiceLength): boolean {
  const held = { startsAt: slot.startsAt, endsAt: addMinutes(slot.endsAt, service.bufferMin) };
  return !schedule.bookings.some(
    (booking) =>
      booking.staffId === slot.staffId &&
      overlaps(held, {
        startsAt: booking.startsAt,
        endsAt: addMinutes(booking.endsAt, booking.bufferMin),
      }),
  );
}

/** Every free start time on a date, on a 15-minute grid, across all staff. */
export function findFreeSlots(
  schedule: Schedule,
  service: ServiceLength,
  date: string,
  now: Date,
): Slot[] {
  const slots: Slot[] = [];
  for (const staff of schedule.staff) {
    for (const window of workingWindows(schedule, staff, date)) {
      let startsAt = window.startsAt;
      while (addMinutes(startsAt, service.durationMin) <= window.endsAt) {
        const slot = {
          staffId: staff.id,
          startsAt,
          endsAt: addMinutes(startsAt, service.durationMin),
        };
        if (startsAt >= now && isClear(schedule, slot, service)) slots.push(slot);
        startsAt = addMinutes(startsAt, SLOT_STEP_MIN);
      }
    }
  }
  return slots.sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
}

export type SlotCheck = 'ok' | 'in_past' | 'outside_hours' | 'clash';

/** Whether a specific booking time works; the database still has the final say on clashes. */
export function checkSlot(
  schedule: Schedule,
  service: ServiceLength,
  slot: Slot,
  date: string,
  now: Date,
): SlotCheck {
  if (slot.startsAt < now) return 'in_past';
  const staff = schedule.staff.find((member) => member.id === slot.staffId);
  const inside =
    staff &&
    workingWindows(schedule, staff, date).some(
      (window) => slot.startsAt >= window.startsAt && slot.endsAt <= window.endsAt,
    );
  if (!inside) return 'outside_hours';
  return isClear(schedule, slot, service) ? 'ok' : 'clash';
}
