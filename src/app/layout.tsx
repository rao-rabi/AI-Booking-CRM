import type { Metadata } from 'next';
import { connection } from 'next/server';
import type { ReactNode } from 'react';

import { readAppearance } from '@/features/settings';
import { readSidebarState } from '@/shared/components/app-shell/sidebar-state';
import { PRODUCT_NAME } from '@/shared/components/brand/logo';
import { StyleNonce } from '@/shared/components/style-nonce';

import { fontVariables } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: PRODUCT_NAME,
  description: 'The AI front desk for dental practices',
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Render per request so every page gets a fresh CSP nonce.
  await connection();
  const [{ theme, density, accent }, sidebar] = await Promise.all([
    readAppearance(),
    readSidebarState(),
  ]);

  return (
    <html
      lang="en-GB"
      className={fontVariables}
      data-theme={theme}
      data-density={density}
      data-accent={accent}
      data-sidebar={sidebar}
    >
      <body className="bg-background font-sans text-foreground antialiased">
        <StyleNonce />
        {children}
      </body>
    </html>
  );
}
