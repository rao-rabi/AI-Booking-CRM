import { Caveat, Instrument_Serif, Inter_Tight, JetBrains_Mono } from 'next/font/google';

const display = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-instrument-serif',
});

const ui = Inter_Tight({ subsets: ['latin'], variable: '--font-inter-tight' });

const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono' });

// Only AI suggestions use the handwriting font, so don't delay the first paint for it.
const handwriting = Caveat({ subsets: ['latin'], variable: '--font-caveat', preload: false });

export const fontVariables = [display, ui, mono, handwriting]
  .map((font) => font.variable)
  .join(' ');
