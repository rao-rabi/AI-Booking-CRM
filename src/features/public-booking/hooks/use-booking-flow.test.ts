// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useBookingFlow } from './use-booking-flow';

describe('useBookingFlow', () => {
  it('walks treatment → clinician → time → details', () => {
    const { result } = renderHook(() => useBookingFlow('2026-12-14'));
    act(() => result.current.chooseTreatment('check-up'));
    act(() => result.current.chooseClinician(null));
    act(() => result.current.chooseSlot({ staffId: 'patel', time: '10:00' }));

    expect(result.current.state).toMatchObject({
      step: 'details',
      treatmentId: 'check-up',
      staffId: null,
      slot: { staffId: 'patel', time: '10:00' },
    });
  });

  it('forgets the chosen time when the day changes or the person goes back and re-picks', () => {
    const { result } = renderHook(() => useBookingFlow('2026-12-14'));
    act(() => result.current.chooseTreatment('check-up'));
    act(() => result.current.chooseClinician('hughes'));
    act(() => result.current.chooseSlot({ staffId: 'hughes', time: '09:00' }));
    act(() => result.current.back());
    act(() => result.current.chooseDate('2026-12-15'));

    expect(result.current.state).toMatchObject({ step: 'time', date: '2026-12-15', slot: null });
  });
});
