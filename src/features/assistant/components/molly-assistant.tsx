'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useState } from 'react';

import { Molly } from '@/shared/components/molly/molly';
import { MollyStage } from '@/shared/components/molly/molly-stage';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/shared/components/ui/sheet';

import { askMollyAction } from '../api/ask-molly-action';
import type { Answer } from '../data/answer';
import { PATIENT_SUGGESTIONS, PRACTICE_SUGGESTIONS } from '../data/suggestions';
import { useAskMollyEvent } from '../hooks/use-ask-molly-event';
import { type AskInput, useMollyChat } from '../hooks/use-molly-chat';
import { AskForm } from './ask-form';
import { ChatLog } from './chat-log';

const PATIENT_PAGE = /^\/patients\/([0-9a-f-]{36})$/;
const ask = (input: AskInput) => askMollyAction(input) as Promise<Answer>;

/** Molly on every screen: a floating button that opens her answers panel. */
export function MollyAssistant() {
  const patientId = PATIENT_PAGE.exec(usePathname())?.[1];
  const [open, setOpen] = useState(false);
  const { entries, pending, send } = useMollyChat(ask);
  useAskMollyEvent(
    useCallback(
      (text: string) => {
        setOpen(true);
        send(text, { text, patientId });
      },
      [send, patientId],
    ),
  );
  const pose = pending ? 'think' : entries.length > 0 ? 'point' : 'wave';
  const suggestions = patientId
    ? [...PATIENT_SUGGESTIONS, ...PRACTICE_SUGGESTIONS]
    : PRACTICE_SUGGESTIONS;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label="Ask Molly"
        className="group fixed right-4 bottom-4 z-40 grid size-16 place-items-center rounded-full border border-ai/30 bg-card shadow-lg transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring md:right-6 md:bottom-6"
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 animate-glow rounded-full bg-[radial-gradient(circle,var(--color-ai-soft)_0%,transparent_70%)]"
        />
        <Molly pose="wave" className="relative size-12" />
      </SheetTrigger>
      <SheetContent className="w-full gap-0 p-0 sm:max-w-md">
        <SheetHeader className="flex-row items-center gap-3 border-b bg-accent p-4 pr-12">
          <MollyStage pose={pose} className="size-20 shrink-0" />
          <div>
            <SheetTitle>Ask Molly</SheetTitle>
            <SheetDescription>
              Diary, free times, patients and numbers. I only read: I never change a record.
            </SheetDescription>
          </div>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto p-4">
          {entries.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {patientId
                ? 'Ask me about this patient, or anything else in the practice.'
                : 'Tap a suggestion, or type a question such as “Who is Dr Hughes seeing tomorrow?”'}
            </p>
          ) : (
            <ChatLog entries={entries} pending={pending} />
          )}
        </div>
        <AskForm
          suggestions={suggestions}
          pending={pending}
          onAsk={(text) => send(text, { text, patientId })}
          onSuggestion={({ label, question }) => send(label, { question, patientId })}
        />
      </SheetContent>
    </Sheet>
  );
}
