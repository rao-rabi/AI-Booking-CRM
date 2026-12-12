import { describe, expect, it } from 'vitest';

import { hoursFromForm, summariseHours } from './weekly-hours';

describe('hoursFromForm', () => {
  it('reads working days and skips days off', () => {
    const result = hoursFromForm({
      monOpens: '08:30',
      monCloses: '17:30',
      tueOpens: '',
      tueCloses: '',
    });

    expect(result).toEqual({ ok: true, hours: { mon: [{ opens: '08:30', closes: '17:30' }] } });
  });

  it('names the day whose hours are half filled or back to front', () => {
    expect(hoursFromForm({ wedOpens: '09:00', wedCloses: '' })).toEqual({ ok: false, day: 'wed' });
    expect(hoursFromForm({ friOpens: '17:00', friCloses: '09:00' })).toEqual({
      ok: false,
      day: 'fri',
    });
  });
});

describe('summariseHours', () => {
  it('groups consecutive days with the same shift', () => {
    const shift = [{ opens: '08:30', closes: '17:30' }];
    expect(
      summariseHours({
        mon: shift,
        tue: shift,
        wed: shift,
        thu: shift,
        fri: shift,
        sat: [{ opens: '09:00', closes: '13:00' }],
      }),
    ).toEqual(['Mon–Fri 08:30–17:30', 'Sat 09:00–13:00']);
  });
});
