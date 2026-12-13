import { describe, expect, test } from 'vitest';

import { setupSteps } from './setup-steps';

describe('setupSteps', () => {
  test('a brand-new practice has everything still to do, team first', () => {
    const steps = setupSteps({ clinicians: 0, treatments: 0, patients: 0, bookingPage: false });
    expect(steps.map((s) => [s.id, s.done])).toEqual([
      ['team', false],
      ['treatments', false],
      ['patients', false],
      ['booking', false],
    ]);
  });

  test('each step is done once there is something there', () => {
    const steps = setupSteps({ clinicians: 2, treatments: 6, patients: 1, bookingPage: true });
    expect(steps.every((s) => s.done)).toBe(true);
  });
});
