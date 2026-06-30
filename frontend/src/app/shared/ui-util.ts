/** Funções utilitárias de apresentação (cores de capa, formatação de tempo). */

const PALETTES: [string, string][] = [
  ['#1db954', '#0d6b32'],
  ['#e0556b', '#7a213a'],
  ['#3b82f6', '#1e3a8a'],
  ['#f59e0b', '#92400e'],
  ['#8b5cf6', '#4c1d95'],
  ['#06b6d4', '#0e5a6b'],
  ['#ec4899', '#831843'],
  ['#14b8a6', '#0f5f57']
];

/** Gera um gradiente determinístico a partir de um texto (nome da banda/álbum). */
export function gradientFor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) & 0xffffffff;
  const [a, b] = PALETTES[Math.abs(hash) % PALETTES.length];
  return `linear-gradient(135deg, ${a}, ${b})`;
}

export function initialOf(text: string): string {
  return (text?.trim()?.charAt(0) || '?').toUpperCase();
}

export function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) seconds = 0;
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}
