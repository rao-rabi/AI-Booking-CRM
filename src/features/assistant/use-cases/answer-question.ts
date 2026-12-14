import type { Answer, Lookups } from '../data/answer';
import type { Question } from '../data/question';
import { diaryAnswer } from './answers/diary';
import { patientAnswer } from './answers/patient';
import { patientListAnswer, statAnswer, waitlistAnswer } from './answers/practice';
import { freeSlotsAnswer } from './answers/slots';

type PatientQuestion = Extract<Question, { kind: 'patient' }>;

const NOT_UNDERSTOOD: Answer = {
  kind: 'text',
  text: "I can't answer that one yet. Try one of the suggestions, or ask about free times, the diary, a patient, recalls, revenue or this month's appointments.",
};

async function findPatient(q: PatientQuestion, lookups: Lookups, currentPatientId?: string) {
  if (!q.name) {
    return currentPatientId
      ? lookups.patient(currentPatientId)
      : 'Which patient? Add their name, or open their record and ask again.';
  }
  const matches = await lookups.findPatients(q.name);
  const exact = matches.filter((m) => m.name.toLowerCase() === q.name?.toLowerCase());
  const only = exact.length === 1 ? exact[0] : matches.length === 1 ? matches[0] : undefined;
  if (only) return lookups.patient(only.id);
  if (matches.length === 0) return `I couldn't find a patient called "${q.name}".`;
  return {
    kind: 'rows',
    title: `${matches.length} patients match "${q.name}". Which one?`,
    rows: matches.map((m) => ({
      primary: m.name,
      secondary: m.phone ?? 'No phone',
      href: `/patients/${m.id}`,
    })),
    empty: '',
  } satisfies Answer;
}

/** Answers one lookup from live data. Read-only: nothing here changes the practice's records. */
export async function answerQuestion(
  question: Question | null,
  lookups: Lookups,
  currentPatientId?: string,
): Promise<Answer> {
  switch (question?.kind) {
    case 'free_slots':
      return freeSlotsAnswer(question, lookups);
    case 'diary':
      return diaryAnswer(question, lookups);
    case 'patient_list':
      return patientListAnswer(question, lookups);
    case 'stat':
      return statAnswer(question, lookups);
    case 'waiting_list':
      return waitlistAnswer(lookups);
    case 'patient': {
      const found = await findPatient(question, lookups, currentPatientId);
      if (found === null) return { kind: 'text', text: 'That patient could not be found.' };
      if (typeof found === 'string') return { kind: 'text', text: found };
      return 'kind' in found ? found : patientAnswer(found, question, lookups);
    }
    default:
      return NOT_UNDERSTOOD;
  }
}
