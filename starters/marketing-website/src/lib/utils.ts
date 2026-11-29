export { cn } from 'cn';

/** Inline style for `data-reveal` elements: staggers the fade-in (see globals.css). */
export const revealDelay = (ms: number) => ({ '--reveal-delay': `${ms}ms` }) as React.CSSProperties;
