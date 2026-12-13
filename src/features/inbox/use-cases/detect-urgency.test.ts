import { describe, expect, test } from 'vitest';

import { detectUrgency, urgentFirst } from './detect-urgency';

describe('spotting urgent messages', () => {
  test('flags swelling and severe pain for a clinician today', () => {
    expect(
      detectUrgency('My face has swollen up since last night and the pain is really bad'),
    ).toEqual({ level: 'urgent', signs: ['swelling', 'severe pain'] });
  });

  test('raises swelling near the eye and trouble swallowing to an emergency', () => {
    const urgency = detectUrgency('The swelling is spreading up to my eye and I can’t swallow');
    expect(urgency?.level).toBe('emergency');
    expect(urgency?.signs).toEqual(
      expect.arrayContaining(['swelling near the eye or neck', 'swelling']),
    );
  });

  test('a knocked-out tooth after an accident is urgent', () => {
    expect(detectUrgency('My son had an accident and his tooth fell out')?.signs).toEqual([
      'knocked-out tooth',
      'injury',
    ]);
  });

  test('leaves routine requests alone', () => {
    expect(detectUrgency('Could I book a check-up next Tuesday after 3?')).toBeNull();
    expect(detectUrgency('Can I move my cleaning to Friday?')).toBeNull();
  });

  test('puts emergencies first, then urgent, then the rest in their order', () => {
    const sorted = urgentFirst([
      { id: 'a', body: 'Can I book a check-up?' },
      { id: 'b', body: 'My gum is swollen' },
      { id: 'c', body: 'Swelling up to my neck, struggling to breathe' },
      { id: 'd', body: 'Running late, sorry' },
    ]);
    expect(sorted.map((m) => m.id)).toEqual(['c', 'b', 'a', 'd']);
  });
});
