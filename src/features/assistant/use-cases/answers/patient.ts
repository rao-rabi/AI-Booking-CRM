import { formatDate } from '@/shared/lib/time/format';
import { formatUkPhone } from '@/shared/lib/validation/uk-phone';

import type { Answer, Fact, Lookups, PatientFile, Row } from '../../data/answer';
import type { Question } from '../../data/question';
import { whenLabel } from './format';

type PatientQuestion = Extract<Question, { kind: 'patient' }>;

const TYPES: Record<string, string> = { nhs: 'NHS', private: 'Private', plan: 'On a plan' };
const VISIT_STATUS: Record<string, string> = { no_show: 'FTA', cancelled: 'cancelled' };

function visitRows(file: PatientFile, timeZone: string, now: Date, shown: number): Row[] {
  return file.visits
    .filter((v) => v.startsAt <= now)
    .slice(0, shown)
    .map((v) => ({
      primary: whenLabel(v.startsAt, timeZone),
      secondary: `${v.service} with ${v.clinician}${VISIT_STATUS[v.status] ? ` · ${VISIT_STATUS[v.status]}` : ''}`,
      tone: v.status === 'no_show' ? 'danger' : undefined,
    }));
}

const birthDate = (date: string) =>
  formatDate(date, { day: 'numeric', month: 'short', year: 'numeric' });

function facts(file: PatientFile, timeZone: string, now: Date): Fact[] {
  const next = file.visits.filter((v) => v.startsAt > now && v.status !== 'cancelled').at(-1);
  return [
    { label: 'Phone', value: file.phone ? formatUkPhone(file.phone) : 'Not recorded' },
    { label: 'Email', value: file.email ?? 'Not recorded' },
    {
      label: 'Date of birth',
      value: file.dateOfBirth ? birthDate(file.dateOfBirth) : 'Not recorded',
    },
    { label: 'Patient', value: TYPES[file.patientType] ?? file.patientType },
    { label: 'Next appointment', value: next ? whenLabel(next.startsAt, timeZone) : 'None booked' },
  ];
}

/** One patient, drawn from their record; opening it this way is logged like opening the record. */
export function patientAnswer(file: PatientFile, q: PatientQuestion, lookups: Lookups): Answer {
  const { timeZone, now } = lookups;
  const base = {
    kind: 'patient' as const,
    title: file.name,
    alerts: file.allergies.map((a) => `${a.substance} (${a.severity})`),
    link: { href: `/patients/${file.id}`, label: 'Open the record' },
  };
  if (q.focus === 'visits') {
    return {
      ...base,
      facts: [],
      rows: visitRows(file, timeZone, now, 8),
      note: 'Most recent first.',
    };
  }
  if (q.focus === 'allergies') {
    const none = file.allergies.length === 0 ? 'No known allergies recorded.' : undefined;
    return { ...base, facts: [], rows: [], note: none };
  }
  if (q.focus === 'medical') {
    if (!file.medical) {
      return {
        ...base,
        facts: [],
        rows: [],
        note: 'Only the clinical team can see medical history.',
      };
    }
    return {
      ...base,
      facts: [
        { label: 'Conditions', value: file.medical.conditions || 'None recorded' },
        { label: 'Medication', value: file.medical.medications || 'None recorded' },
      ],
      rows: [],
    };
  }
  return { ...base, facts: facts(file, timeZone, now), rows: visitRows(file, timeZone, now, 3) };
}
