import { AiUnavailable, type ModelAnswer, type ModelCall } from '@/shared/lib/ai/model-client';

import { formatUkPhone, toUkE164 } from '@/shared/lib/validation/uk-phone';

import { modelAnswerSchema, type Proposal } from '../data/proposal-schema';
import { buildPrompt, type PromptContext, type Refs } from './build-prompt';
import { draftReply } from './draft-reply';

/** About 500 tokens. Longer messages go straight to a person. */
const MAX_MESSAGE_CHARS = 2000;

type SlotRequest = {
  serviceId: string;
  staffId: string | null;
  fromDate: string | null;
  timeOfDay: 'morning' | 'afternoon' | 'any';
  notBefore: string | null;
};
type AiLog = {
  model: string;
  output: Proposal | null;
  inputTokens: number;
  outputTokens: number;
  decision: 'pending' | 'failed';
};

export type ProposeDeps = {
  withinBudget: () => Promise<boolean>;
  callModel: (call: ModelCall) => Promise<ModelAnswer>;
  findSlot: (
    request: SlotRequest,
  ) => Promise<{ staffId: string; date: string; time: string } | null>;
  log: (entry: AiLog) => Promise<string>;
};
export type ProposeInput = { body: string; practice: string; context: PromptContext };
export type ProposeResult =
  | { ok: true; eventId: string; proposal: Proposal }
  | { ok: false; reason: 'too_long' | 'over_budget' | 'unavailable' | 'invalid' };

async function bookingFor(
  answer: ReturnType<typeof modelAnswerSchema.parse>,
  refs: Refs,
  deps: ProposeDeps,
) {
  const service = answer.service ? refs.services.get(answer.service) : undefined;
  if (answer.intent !== 'book' || !service) return null;
  const clinician = answer.clinician ? refs.clinicians.get(answer.clinician) : undefined;
  const slot = await deps.findSlot({
    serviceId: service.id,
    staffId: clinician?.id ?? null,
    fromDate: answer.date,
    timeOfDay: answer.timeOfDay,
    notBefore: answer.notBefore,
  });
  const staff = slot && [...refs.clinicians.values()].find((item) => item.id === slot.staffId);
  if (!slot || !staff) return null;
  return {
    serviceId: service.id,
    serviceName: service.name,
    staffId: staff.id,
    staffName: staff.name,
    date: slot.date,
    time: slot.time,
  };
}

/** A name and a real UK number, or nothing: half-read details are not worth pre-filling. */
function senderFrom(answer: { senderName: string | null; senderPhone: string | null }) {
  const e164 = answer.senderPhone ? toUkE164(answer.senderPhone) : null;
  const phone = e164 ? formatUkPhone(e164) : null;
  return answer.senderName && phone ? { name: answer.senderName, phone } : null;
}

/**
 * Turns one patient message into a proposal a person can accept or discard. The model only
 * classifies the message; the free time is found in code and the reply is a template.
 * Nothing here writes a booking.
 */
export async function proposeFromMessage(
  input: ProposeInput,
  deps: ProposeDeps,
): Promise<ProposeResult> {
  if (input.body.length > MAX_MESSAGE_CHARS) return { ok: false, reason: 'too_long' };
  if (!(await deps.withinBudget())) return { ok: false, reason: 'over_budget' };

  const { call, refs } = buildPrompt(input.context, input.body);
  let answer: ModelAnswer;
  try {
    answer = await deps.callModel(call);
  } catch (error) {
    if (error instanceof AiUnavailable) return { ok: false, reason: 'unavailable' };
    throw error;
  }
  const usage = {
    model: answer.model,
    inputTokens: answer.inputTokens,
    outputTokens: answer.outputTokens,
  };

  const parsed = modelAnswerSchema.safeParse(answer.input);
  if (!parsed.success) {
    await deps.log({ ...usage, output: null, decision: 'failed' });
    return { ok: false, reason: 'invalid' };
  }
  const booking = await bookingFor(parsed.data, refs, deps);
  const proposal: Proposal = {
    intent: parsed.data.intent,
    summary: parsed.data.summary,
    booking,
    reply: draftReply(parsed.data.intent, booking, input.practice),
    sender: senderFrom(parsed.data),
  };
  const eventId = await deps.log({ ...usage, output: proposal, decision: 'pending' });
  return { ok: true, eventId, proposal };
}
