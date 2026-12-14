'use client';

import { PRODUCT_NAME } from '@/shared/lib/brand';
import { useState, useTransition } from 'react';

import { Card } from '@/shared/components/ui/card';

import {
  saveAccentAction,
  savePreferencesAction,
  type SettingsResult,
} from '../api/appearance-actions';
import type { Accent, Appearance, Density, Theme } from '../data/appearance';
import { OptionCards } from './option-cards';
import { ACCENT_OPTIONS, DENSITY_OPTIONS, THEME_OPTIONS } from './previews';

type Props = { appearance: Appearance; canChangeAccent: boolean };

/** Appearance settings. Each choice saves straight away, so the page changes as you pick. */
export function AppearanceForm({ appearance, canChangeAccent }: Props) {
  const [prefs, setPrefs] = useState({ theme: appearance.theme, density: appearance.density });
  const [accent, setAccent] = useState(appearance.accent);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Show the choice at once; put it back if the server refuses it.
  const save = (run: () => Promise<SettingsResult>, undo: () => void) =>
    startTransition(async () => {
      const result = await run();
      if (!result.ok) undo();
      setError(result.ok ? null : result.message);
    });

  const choosePrefs = (next: { theme: Theme; density: Density }) => {
    const before = prefs;
    setPrefs(next);
    save(
      () => savePreferencesAction(next),
      () => setPrefs(before),
    );
  };
  const chooseAccent = (next: Accent) => {
    const before = accent;
    setAccent(next);
    save(
      () => saveAccentAction({ accent: next }),
      () => setAccent(before),
    );
  };

  return (
    <div className="flex flex-col gap-4 md:gap-6" aria-busy={pending}>
      <Card className="gap-6 p-4 md:p-6">
        <div>
          <h3 className="font-semibold">Your view</h3>
          <p className="text-sm text-muted-foreground">
            Only changes how {PRODUCT_NAME} looks for you.
          </p>
        </div>
        <OptionCards
          legend="Theme"
          name="theme"
          value={prefs.theme}
          options={THEME_OPTIONS}
          onChange={(theme) => choosePrefs({ ...prefs, theme })}
        />
        <OptionCards
          legend="Density"
          name="density"
          value={prefs.density}
          options={DENSITY_OPTIONS}
          onChange={(density) => choosePrefs({ ...prefs, density })}
        />
      </Card>
      <Card className="gap-6 p-4 md:p-6">
        <div>
          <h3 className="font-semibold">Practice accent colour</h3>
          <p className="text-sm text-muted-foreground">
            {canChangeAccent
              ? 'Changes buttons and highlights for everyone in your practice.'
              : 'Only the practice owner can change this.'}
          </p>
        </div>
        <OptionCards
          legend="Accent colour"
          name="accent"
          value={accent}
          options={ACCENT_OPTIONS}
          disabled={!canChangeAccent}
          onChange={chooseAccent}
        />
      </Card>
      <p role="status" className="min-h-5 text-sm text-destructive">
        {error}
      </p>
    </div>
  );
}
