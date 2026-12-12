import { describe, expect, it } from 'vitest';

import { CHART_ROWS, currentState, isAdultTooth, palmer } from './tooth-chart';

describe('tooth notation', () => {
  it('shows FDI numbers in Palmer notation', () => {
    expect(palmer(16)).toBe('UR6');
    expect(palmer(21)).toBe('UL1');
    expect(palmer(33)).toBe('LL3');
    expect(palmer(48)).toBe('LR8');
  });

  it('accepts only the 32 adult teeth', () => {
    expect(isAdultTooth(11)).toBe(true);
    expect(isAdultTooth(19)).toBe(false);
    expect(isAdultTooth(51)).toBe(false);
    expect(isAdultTooth(10)).toBe(false);
  });

  it('lays out the chart with the patient’s right on the viewer’s left', () => {
    expect(CHART_ROWS[0]!.slice(6, 10)).toEqual([12, 11, 21, 22]);
    expect(CHART_ROWS[1]![0]).toBe(48);
    expect(CHART_ROWS.flat()).toHaveLength(32);
  });

  it('keeps the newest finding per tooth', () => {
    const state = currentState([
      { tooth: 16, condition: 'filled' },
      { tooth: 16, condition: 'caries' },
      { tooth: 21, condition: 'crown' },
    ]);
    expect(state.get(16)?.condition).toBe('filled');
    expect(state.size).toBe(2);
  });
});
