import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { fontVariables } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'Stub',
  description: 'A booking CRM for appointment-based businesses',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" className={fontVariables}>
      <body className="bg-paper font-ui text-ink antialiased">{children}</body>
    </html>
  );
}
