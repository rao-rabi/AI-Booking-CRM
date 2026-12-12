'use client';

import type { ReactNode } from 'react';

import { cn } from 'cn';

type Option<T extends string> = { value: T; label: string; hint?: string; preview: ReactNode };

type Props<T extends string> = {
  legend: string;
  name: string;
  value: T;
  options: Option<T>[];
  disabled?: boolean;
  onChange: (value: T) => void;
};

/** A radio group drawn as cards: native radios, so arrow keys and screen readers just work. */
export function OptionCards<T extends string>(props: Props<T>) {
  const { legend, name, value, options, disabled, onChange } = props;
  return (
    <fieldset disabled={disabled} className="flex flex-col gap-3 disabled:opacity-60">
      <legend className="mb-3 text-sm font-medium">{legend}</legend>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              'flex cursor-pointer flex-col gap-2 rounded-lg border bg-card p-3 transition-colors hover:border-primary/50',
              'has-[:disabled]:cursor-not-allowed has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50',
              option.value === value && 'border-primary bg-accent',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.preview}
            <span className="text-sm font-medium">{option.label}</span>
            {option.hint ? (
              <span className="text-xs text-muted-foreground">{option.hint}</span>
            ) : null}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
