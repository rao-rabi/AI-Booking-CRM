'use client';

import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useId, useState } from 'react';

import { Molly } from '@/shared/components/molly/molly';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { usePatientSearch } from '@/shared/hooks/use-patient-search';
import { askMolly } from '@/shared/lib/ai/ask-molly';
import { formatUkPhone } from '@/shared/lib/validation/uk-phone';

import { filterCommands } from '../data/commands';
import { useActiveIndex } from '../hooks/use-active-index';
import { useCommandShortcut } from '../hooks/use-command-shortcut';
import { CommandResults, optionId, type Result } from './command-results';
import { CommandTrigger } from './command-trigger';

const MIN_SEARCH = 2;
const PATIENTS_SHOWN = 5;
const MIN_QUESTION = 4;
const ASK = 'ask-molly';

/** Search: find a patient, jump to a task or pass a question to Molly, without the mouse. */
export function CommandBar() {
  const router = useRouter();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const searching = open && query.trim().length >= MIN_SEARCH;
  const search = usePatientSearch(query.trim(), searching);
  useCommandShortcut(useCallback(() => setOpen(true), []));

  const patients: Result[] =
    searching && search.status === 'ready'
      ? search.patients.slice(0, PATIENTS_SHOWN).map((p) => ({
          key: p.id,
          label: p.name,
          detail: p.phone ? formatUkPhone(p.phone) : undefined,
          href: `/patients/${p.id}`,
          icon: 'patient',
          group: 'Patients',
        }))
      : [];
  const results: Result[] = [
    ...patients,
    ...filterCommands(query).map((c) => ({
      key: c.id,
      label: c.label,
      href: c.href,
      icon: c.id,
      group: 'Go to' as const,
    })),
    ...(query.trim().length >= MIN_QUESTION
      ? [
          {
            key: ASK,
            label: `Ask Molly “${query.trim()}”`,
            href: '',
            icon: 'ask',
            group: 'Ask Molly',
          } as const,
        ]
      : []),
  ];
  const choose = (index: number) => {
    const result = results[index];
    if (!result) return;
    setOpen(false);
    setQuery('');
    if (result.key === ASK) askMolly(query.trim());
    else router.push(result.href);
  };
  const { active, setActive, onKeyDown } = useActiveIndex(results.length, choose);

  return (
    <>
      <CommandTrigger onOpen={() => setOpen(true)} />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          className="top-[12%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl"
        >
          <div className="flex items-center gap-3 border-b px-4 py-3">
            <Molly pose="think" still className="size-9 shrink-0" />
            <div className="min-w-0">
              <DialogTitle className="text-sm">Search</DialogTitle>
              <DialogDescription className="text-xs">
                Find a patient, jump to a task, or ask Molly a question.
              </DialogDescription>
            </div>
          </div>
          <label className="relative block border-b">
            <span className="sr-only">Search patients and tasks</span>
            <Search
              className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              autoFocus
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={active >= 0 ? optionId(listId, active) : undefined}
              value={query}
              maxLength={100}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Name, phone or a task"
              className="h-12 w-full bg-transparent pr-4 pl-11 text-sm outline-none placeholder:text-muted-foreground"
            />
          </label>
          {results.length > 0 ? (
            <CommandResults
              id={listId}
              results={results}
              active={active}
              onHover={setActive}
              onChoose={choose}
            />
          ) : (
            <p role="status" className="px-4 py-8 text-center text-sm text-muted-foreground">
              {search.status === 'loading' ? 'Searching…' : `Nothing matches “${query}”.`}
            </p>
          )}
          <p className="hidden border-t px-4 py-2 text-xs text-muted-foreground sm:block">
            ↑ ↓ to move · Enter to open · Esc to close
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}
