import type { ScheduleMode } from '../api/get-schedule-view';

/** Schedule state lives in the URL, so a refresh or a shared link shows the same view. */
export function scheduleHref(state: { view: ScheduleMode; date: string; staff?: string }): string {
  const params = new URLSearchParams({ view: state.view, date: state.date });
  if (state.staff) params.set('staff', state.staff);
  return `/schedule?${params}`;
}
