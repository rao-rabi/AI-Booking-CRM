'use client';

import type { ReactNode } from 'react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';

export type RecordTab = { value: string; label: string; count?: number; content: ReactNode };

/**
 * The record's sections. Switching happens in the browser, not by URL: every load of the
 * record is written to the access log, and changing tabs is not opening it again.
 */
export function RecordTabs({ tabs }: { tabs: RecordTab[] }) {
  return (
    <Tabs defaultValue={tabs[0]?.value} className="gap-4 md:gap-6">
      <div className="-mx-1 overflow-x-auto px-1 pb-1">
        <TabsList className="h-11 rounded-xl">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="h-9 rounded-lg px-3">
              {tab.label}
              {tab.count ? (
                <span className="rounded-full bg-background px-1.5 text-xs text-muted-foreground tabular-nums">
                  {tab.count}
                </span>
              ) : null}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {tabs.map((tab) => (
        <TabsContent
          key={tab.value}
          value={tab.value}
          className="flex animate-rise flex-col gap-4 md:gap-6"
        >
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
