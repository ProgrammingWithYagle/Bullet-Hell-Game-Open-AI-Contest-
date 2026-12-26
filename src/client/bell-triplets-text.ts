import texts from './bell-triplets-help.json';

function words(locale: string) {
  return texts[locale as keyof typeof texts] ?? texts.en;
}
export function tripletGuide(locale: string) {
  return words(locale)[0];
}
export function tripletHint(phase: number, variant: string, locale: string) {
  const notes = words(locale);
  if (variant === 'crazed') return phase >= 3 ? notes[5] : notes[6];
  if (variant === 'brutal' && phase >= 1) return notes[4];
  return notes[1 + Math.min(2, Math.max(0, phase))];
}
