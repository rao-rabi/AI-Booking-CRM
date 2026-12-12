'use client';

import { useReducer } from 'react';

export type Step = 'treatment' | 'clinician' | 'time' | 'details' | 'done';
export type Slot = { staffId: string; time: string };
type FlowState = {
  step: Step;
  treatmentId: string | null;
  /** null means "first available". */
  staffId: string | null;
  date: string;
  slot: Slot | null;
};

type Action =
  | { type: 'treatment'; id: string }
  | { type: 'clinician'; id: string | null }
  | { type: 'date'; date: string }
  | { type: 'slot'; slot: Slot }
  | { type: 'done' }
  | { type: 'back' };

const PREVIOUS: Record<Step, Step> = {
  treatment: 'treatment',
  clinician: 'treatment',
  time: 'clinician',
  details: 'time',
  done: 'done',
};

function flowReducer(state: FlowState, action: Action): FlowState {
  switch (action.type) {
    case 'treatment':
      return { ...state, step: 'clinician', treatmentId: action.id, slot: null };
    case 'clinician':
      return { ...state, step: 'time', staffId: action.id, slot: null };
    case 'date':
      return { ...state, date: action.date, slot: null };
    case 'slot':
      return { ...state, step: 'details', slot: action.slot };
    case 'done':
      return { ...state, step: 'done' };
    case 'back':
      return { ...state, step: PREVIOUS[state.step] };
  }
}

/** The booking steps, one choice at a time; a new choice clears what depended on the old one. */
export function useBookingFlow(today: string) {
  const [state, dispatch] = useReducer(flowReducer, {
    step: 'treatment',
    treatmentId: null,
    staffId: null,
    date: today,
    slot: null,
  });
  return {
    state,
    chooseTreatment: (id: string) => dispatch({ type: 'treatment', id }),
    chooseClinician: (id: string | null) => dispatch({ type: 'clinician', id }),
    chooseDate: (date: string) => dispatch({ type: 'date', date }),
    chooseSlot: (slot: Slot) => dispatch({ type: 'slot', slot }),
    finish: () => dispatch({ type: 'done' }),
    back: () => dispatch({ type: 'back' }),
  };
}
