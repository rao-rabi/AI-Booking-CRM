'use client';

import { SendHorizontal } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';

import type { Suggestion } from '../data/suggestions';

type Props = {
  suggestions: Suggestion[];
  pending: boolean;
  onAsk: (text: string) => void;
  onSuggestion: (suggestion: Suggestion) => void;
};

/** Suggestions to tap and a box to type a question in. */
export function AskForm({ suggestions, pending, onAsk, onSuggestion }: Props) {
  const [text, setText] = useState('');
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (text.trim().length < 2 || pending) return;
    onAsk(text.trim());
    setText('');
  };
  return (
    <div className="flex flex-col gap-3 border-t bg-card p-4">
      <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" aria-label="Suggestions">
        {suggestions.map((suggestion) => (
          <li key={suggestion.label} className="shrink-0">
            <button
              type="button"
              disabled={pending}
              onClick={() => onSuggestion(suggestion)}
              className="min-h-10 rounded-full border bg-background px-3 text-sm hover:border-ai hover:bg-ai-soft disabled:opacity-50"
            >
              {suggestion.label}
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={submit} className="flex gap-2">
        <label htmlFor="molly-question" className="sr-only">
          Ask Molly
        </label>
        <Input
          id="molly-question"
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={200}
          autoComplete="off"
          placeholder="Free times with Dr Patel on Friday?"
          className="h-10"
        />
        <Button type="submit" size="icon" className="size-10" disabled={pending} aria-label="Ask">
          <SendHorizontal />
        </Button>
      </form>
    </div>
  );
}
