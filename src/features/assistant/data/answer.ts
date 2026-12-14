import type { CountMetric } from './question';
import type { WeeklyHours } from '@/shared/lib/db/schema/columns';

export type Link = { href: string; label: string };
export type Row = {
  primary: string;
  secondary: string;
  href?: string;
  tone?: 'warning' | 'danger';
};
export type Fact = { label: string; value: string };

/** What Molly shows. Built in code from the database, never written by the model. */
export type Answer =
  | { kind: 'text'; text: string }
  | { kind: 'rows'; title: string; rows: Row[]; empty: string; link?: Link }
  | { kind: 'stat'; title: string; value: string; detail: string; note?: string; link?: Link }
  | {
      kind: 'patient';
      title: string;
      facts: Fact[];
      alerts: string[];
      rows: Row[];
      note?: string;
      link: Link;
    };

/** Read-only lookups the answers draw on, each run as the signed-in member. */
export type Lookups = {
  today: string;
  timeZone: string;
  now: Date;
  diary: (from: string, days: number) => Promise<Diary>;
  findPatients: (name: string) => Promise<{ id: string; name: string; phone: string | null }[]>;
  patient: (id: string) => Promise<PatientFile | null>;
  patientList: (list: 'recall' | 'missed' | 'upcoming') => Promise<{
    total: number;
    rows: { id: string; name: string; lastVisit: Date | null; nextVisit: Date | null }[];
  }>;
  count: (metric: CountMetric, from: string, days: number) => Promise<number>;
  revenuePence: (from: string, days: number) => Promise<number>;
  waitlist: () => Promise<{
    waiting: number;
    gaps: { startsAt: Date; clinician: string; fits: number }[];
  }>;
};

export type Diary = {
  timeZone: string;
  openingHours: WeeklyHours;
  staff: { id: string; name: string; workingHours: WeeklyHours }[];
  bookings: {
    staffId: string;
    customerId: string;
    patientName: string;
    serviceName: string;
    startsAt: Date;
    endsAt: Date;
    bufferMin: number;
    status: string;
  }[];
  services: { id: string; name: string; durationMin: number; bufferMin: number }[];
};

export type PatientFile = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  patientType: string;
  dateOfBirth: string | null;
  allergies: { substance: string; severity: string }[];
  visits: { startsAt: Date; status: string; service: string; clinician: string }[];
  /** Null when the person asking isn't on the clinical team. */
  medical: { conditions: string; medications: string } | null;
};
