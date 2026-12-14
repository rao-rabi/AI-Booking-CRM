'use server';

import { z } from 'zod';

import { getDiaryForMember } from '@/features/bookings';
import { aiLimits, withinBudget } from '@/shared/lib/ai/ai-budget';
import { aiUsage } from '@/shared/lib/ai/ai-usage';
import { AiUnavailable, callModel } from '@/shared/lib/ai/model-client';
import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import type { SignedInMember } from '@/shared/lib/security/membership';
import { requireMember } from '@/shared/lib/security/require-member';
import { localDate } from '@/shared/lib/time/zoned';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

import { logQuestion } from '../data/ai-log-repo';
import type { Answer } from '../data/answer';
import { type Question, questionSchema } from '../data/question';
import { answerQuestion } from '../use-cases/answer-question';
import { matchRevenueQuestion } from '../use-cases/match-revenue-question';
import { readQuestion } from '../use-cases/read-question';
import { memberLookups } from './lookups';

const askSchema = z.union([
  z.object({ text: z.string().trim().min(2).max(200), patientId: z.uuid().optional() }),
  // A suggestion is already a lookup: it needs no model call and costs no tokens.
  z.object({ question: questionSchema, patientId: z.uuid().optional() }),
]);

const say = (text: string): Answer => ({ kind: 'text', text });
const INVALID = say('Please ask in a few words, up to 200 characters.');
const OVER_BUDGET = say("I've answered all the questions I can today. The suggestions still work.");
const UNAVAILABLE = say("I can't read typed questions right now. The suggestions still work.");

type Read = { question: Question | null } | { answer: Answer };

async function read(
  member: SignedInMember,
  text: string,
  today: string,
  timeZone: string,
): Promise<Read> {
  const used = await withRls(getDb(), member.userId, (tx) => aiUsage(tx, member, today, timeZone));
  if (!withinBudget(used, aiLimits())) return { answer: OVER_BUDGET };
  const diary = await getDiaryForMember(today, 1);
  try {
    const question = await readQuestion(
      text,
      { catalogue: { services: diary.services, clinicians: diary.staff }, today },
      {
        callModel: (call) => callModel(call),
        log: (entry) =>
          withRls(getDb(), member.userId, (tx) => logQuestion(tx, member, text.length, entry)),
      },
    );
    return { question };
  } catch (error) {
    if (error instanceof AiUnavailable || error instanceof z.ZodError)
      return { answer: UNAVAILABLE };
    throw error;
  }
}

async function readTypedQuestion(
  member: SignedInMember,
  text: string,
  today: string,
  timeZone: string,
): Promise<Read> {
  const question = matchRevenueQuestion(text);
  return question ? { question } : read(member, text, today, timeZone);
}

/** Answers a staff question from live data. Read-only: Molly never changes a record. */
export async function askMollyAction(raw: unknown): Promise<Answer> {
  const member = await requireMember();
  const parsed = askSchema.safeParse(raw);
  if (!parsed.success) return INVALID;
  const { timeZone } = await getWorkspaceSummary(member);
  const today = localDate(new Date(), timeZone);

  const input = parsed.data;
  const result =
    'question' in input
      ? { question: input.question }
      : await readTypedQuestion(member, input.text, today, timeZone);
  if ('answer' in result) return result.answer;
  return answerQuestion(result.question, memberLookups(member, timeZone, today), input.patientId);
}
