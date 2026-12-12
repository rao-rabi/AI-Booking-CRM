import { Fraunces, Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

// For a few accent words in public-page headlines only; everything else stays Inter.
const fraunces = Fraunces({
  subsets: ['latin'],
  style: ['italic'],
  weight: ['500'],
  variable: '--font-fraunces',
});

export const fontVariables = `${inter.variable} ${fraunces.variable}`;
