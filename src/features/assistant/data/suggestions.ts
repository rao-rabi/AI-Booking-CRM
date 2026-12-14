import type { Question } from './question';

export type Suggestion = { label: string; question: Question };

/** Ready-made questions: one tap, no AI call, and they work even when the AI is off. */
export const PRACTICE_SUGGESTIONS: Suggestion[] = [
  { label: "Today's diary", question: { kind: 'diary', day: 'today', clinician: null } },
  {
    label: 'Next free times',
    question: { kind: 'free_slots', service: null, clinician: null, day: 'soon', part: 'any' },
  },
  { label: 'Due a check-up', question: { kind: 'patient_list', list: 'recall' } },
  { label: 'Failed to attend', question: { kind: 'patient_list', list: 'missed' } },
  {
    label: 'Revenue this month',
    question: { kind: 'stat', metric: 'revenue', period: 'this_month' },
  },
  { label: 'Waiting list', question: { kind: 'waiting_list' } },
  {
    label: 'Appointments this month',
    question: { kind: 'stat', metric: 'appointments', period: 'this_month' },
  },
  {
    label: 'New patients this month',
    question: { kind: 'stat', metric: 'new_patients', period: 'this_month' },
  },
];

/** Shown while a patient's record is open: they ask about that patient. */
export const PATIENT_SUGGESTIONS: Suggestion[] = [
  { label: 'This patient', question: { kind: 'patient', name: null, focus: 'summary' } },
  { label: 'Their visits', question: { kind: 'patient', name: null, focus: 'visits' } },
  { label: 'Allergies', question: { kind: 'patient', name: null, focus: 'allergies' } },
  { label: 'Medical history', question: { kind: 'patient', name: null, focus: 'medical' } },
];
