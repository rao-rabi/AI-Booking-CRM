import type { ModelAnswer, ModelCall } from '@/shared/lib/ai/model-client';

import { type Question, questionSchema } from '../data/question';
import { buildQuestionCall, type Catalogue, shortIds } from './question-prompt';

export type ReadLog = {
  model: string;
  output: unknown;
  inputTokens: number;
  outputTokens: number;
  understood: boolean;
};

type Deps = {
  callModel: (call: ModelCall) => Promise<ModelAnswer>;
  log: (entry: ReadLog) => Promise<void>;
};

const fromShort = (prefix: string, items: Catalogue['services'], short?: string | null) =>
  shortIds(prefix, items).find((item) => item.short === short)?.id ?? null;

/** The question's kind without the patient's name, so the AI log holds no personal data. */
const loggable = (question: Question | null) =>
  question && { ...question, ...('name' in question ? { name: Boolean(question.name) } : {}) };

/**
 * Turns a typed question into one read-only lookup. The model never sees patient data and
 * its answer is checked with Zod: anything else comes back as null, and Molly says so.
 */
export async function readQuestion(
  question: string,
  context: { catalogue: Catalogue; today: string },
  deps: Deps,
): Promise<Question | null> {
  const answer = await deps.callModel(
    buildQuestionCall(question, context.catalogue, context.today),
  );
  const parsed = questionSchema.safeParse(answer.input);
  let read: Question | null = parsed.success && parsed.data.kind !== 'unknown' ? parsed.data : null;
  if (read?.kind === 'free_slots' || read?.kind === 'diary') {
    const clinician = fromShort('c', context.catalogue.clinicians, read.clinician);
    read = { ...read, clinician };
    if (read.kind === 'free_slots') {
      read = { ...read, service: fromShort('s', context.catalogue.services, read.service) };
    }
  }
  await deps.log({
    model: answer.model,
    output: loggable(read),
    inputTokens: answer.inputTokens,
    outputTokens: answer.outputTokens,
    understood: read !== null,
  });
  return read;
}
