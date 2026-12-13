'use client';

import { useCallback, useRef, useState, useTransition } from 'react';

import type { Answer } from '../data/answer';
import type { Question } from '../data/question';

export type AskInput = ({ text: string } | { question: Question }) & { patientId?: string };
type NewEntry = { from: 'you'; text: string } | { from: 'molly'; answer: Answer };
export type ChatEntry = NewEntry & { id: number };

const FAILED: Answer = {
  kind: 'text',
  text: 'Something went wrong while I was looking. Please try again.',
};

/** The conversation on screen. Kept in memory only: closing the tab forgets it. */
export function useMollyChat(ask: (input: AskInput) => Promise<Answer>) {
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [pending, startTransition] = useTransition();
  const nextId = useRef(0);

  const send = useCallback(
    (label: string, input: AskInput) => {
      const add = (entry: NewEntry) =>
        setEntries((all) => [...all, { ...entry, id: nextId.current++ }]);
      add({ from: 'you', text: label });
      startTransition(async () => {
        let answer = FAILED;
        try {
          answer = await ask(input);
        } catch {
          // The server already reports the error; the person just needs to know to retry.
        }
        add({ from: 'molly', answer });
      });
    },
    [ask],
  );

  return { entries, pending, send };
}
