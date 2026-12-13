export type Urgency = { level: 'emergency' | 'urgent'; signs: string[] };

type Rule = { sign: string; pattern: RegExp };

// Signs that need A&E or 999, not the practice: these follow NHS guidance on dental swelling.
const EMERGENCY: Rule[] = [
  {
    sign: 'trouble breathing',
    pattern: /(can'?t|cannot|struggling to|hard to|difficult(y)? (to )?)\s*breath/i,
  },
  {
    sign: 'trouble swallowing',
    pattern: /(can'?t|cannot|struggling to|hard to|difficult(y)? (to )?)\s*swallow/i,
  },
  {
    sign: 'swelling near the eye or neck',
    pattern: /swell\w*[^.!?]{0,40}\b(eye|neck)|\b(eye|neck)[^.!?]{0,40}swell/i,
  },
];

// Signs a clinician should triage today.
const URGENT: Rule[] = [
  { sign: 'swelling', pattern: /\bswell|\bswollen/i },
  {
    sign: 'severe pain',
    pattern:
      /(severe|unbearable|agony|excruciating|really bad|terrible|awful)\s*(tooth)?\s*(pain|ache|toothache)|(pain|ache)\s+(is|has been|is getting)\s+(so |really |very )?(bad|severe|unbearable|awful|terrible|worse)|\bin agony\b|painkillers? (are not|aren'?t|not) working/i,
  },
  {
    sign: 'bleeding',
    pattern:
      /bleed\w*[^.!?]{0,30}(won'?t|will not|not|hasn'?t)\s*stop|(heavy|lots of|a lot of) bleed/i,
  },
  {
    sign: 'knocked-out tooth',
    pattern: /knocked[\s-]out|tooth (fell|came) out|lost a (front )?tooth/i,
  },
  { sign: 'injury', pattern: /\b(accident|fell|hit (in|on) the (face|mouth)|punched|injur)/i },
  { sign: 'abscess or fever', pattern: /\babscess|\bfever\b|high temperature/i },
];

const matches = (rules: Rule[], text: string) =>
  rules.filter((rule) => rule.pattern.test(text)).map((rule) => rule.sign);

/**
 * Flags a message that may need a clinician quickly. Plain rules, not the model: they are
 * predictable and free, and a missed flag never stops a person reading the message.
 */
export function detectUrgency(body: string): Urgency | null {
  // Phones type curly apostrophes: "can’t" must read the same as "can't".
  const text = body.replace(/[\u2018\u2019]/g, "'");
  const emergency = matches(EMERGENCY, text);
  const urgent = matches(URGENT, text);
  if (emergency.length > 0) return { level: 'emergency', signs: [...emergency, ...urgent] };
  if (urgent.length > 0) return { level: 'urgent', signs: urgent };
  return null;
}

/** Urgent messages first, then the rest in the order they came. */
export function urgentFirst<T extends { body: string }>(
  messages: T[],
): (T & { urgency: Urgency | null })[] {
  const rank = { emergency: 0, urgent: 1 } as const;
  return messages
    .map((message) => ({ ...message, urgency: detectUrgency(message.body) }))
    .sort(
      (a, b) => (a.urgency ? rank[a.urgency.level] : 2) - (b.urgency ? rank[b.urgency.level] : 2),
    );
}
