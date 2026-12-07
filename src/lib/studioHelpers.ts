export interface WesternZodiacInfo {
  name: string;
  symbol: string;
  order: string;
  start: [number, number];
  end: [number, number];
}

export const WESTERN_ZODIAC_SIGNS: WesternZodiacInfo[] = [
  { name: 'Aries', symbol: '♈', order: '1st sign', start: [3, 21], end: [4, 19] },
  { name: 'Taurus', symbol: '♉', order: '2nd sign', start: [4, 20], end: [5, 20] },
  { name: 'Gemini', symbol: '♊', order: '3rd sign', start: [5, 21], end: [6, 20] },
  { name: 'Cancer', symbol: '♋', order: '4th sign', start: [6, 21], end: [7, 22] },
  { name: 'Leo', symbol: '♌', order: '5th sign', start: [7, 23], end: [8, 22] },
  { name: 'Virgo', symbol: '♍', order: '6th sign', start: [8, 23], end: [9, 22] },
  { name: 'Libra', symbol: '♎', order: '7th sign', start: [9, 23], end: [10, 22] },
  { name: 'Scorpio', symbol: '♏', order: '8th sign', start: [10, 23], end: [11, 21] },
  { name: 'Sagittarius', symbol: '♐', order: '9th sign', start: [11, 22], end: [12, 21] },
  { name: 'Capricorn', symbol: '♑', order: '10th sign', start: [12, 22], end: [1, 19] },
  { name: 'Aquarius', symbol: '♒', order: '11th sign', start: [1, 20], end: [2, 18] },
  { name: 'Pisces', symbol: '♓', order: '12th sign', start: [2, 19], end: [3, 20] },
];

export function formatBarsBeats(currentTimeSec: number, bpm: number): string {
  const safeBpm = Number.isFinite(bpm) && bpm > 20 && bpm < 300 ? bpm : 120;
  const safeTime = Math.max(0, Number.isFinite(currentTimeSec) ? currentTimeSec : 0);
  const totalBeats = safeTime * (safeBpm / 60);
  const totalBars = Math.floor(totalBeats / 4) + 1;
  const beat = (Math.floor(totalBeats) % 4) + 1;
  const beatFraction = totalBeats - Math.floor(totalBeats);
  const sixteenth = Math.floor(beatFraction * 4) + 1;
  const ticks = Math.floor((beatFraction * 4 - Math.floor(beatFraction * 4)) * 240);
  return `${String(totalBars).padStart(3, '0')} . ${beat} . ${sixteenth} . ${String(ticks).padStart(3, '0')}`;
}

export function computeEffectiveStudioGain(
  baseVolume: number,
  activeTrackId: string,
  mutedTracks: Record<string, boolean>,
  soloTrackId: string | null
): number {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(baseVolume) ? baseVolume : 0));
  if (mutedTracks[activeTrackId]) return 0;
  if (soloTrackId !== null && soloTrackId !== activeTrackId) return 0;
  return clamped;
}

export function getWesternZodiac(month: number, day: number): WesternZodiacInfo {
  for (const z of WESTERN_ZODIAC_SIGNS) {
    const [sM, sD] = z.start;
    const [eM, eD] = z.end;
    if (sM === 12 && eM === 1) {
      if ((month === 12 && day >= sD) || (month === 1 && day <= eD)) return z;
    } else if (
      (month === sM && day >= sD) ||
      (month === eM && day <= eD) ||
      (month > sM && month < eM)
    ) {
      return z;
    }
  }
  return WESTERN_ZODIAC_SIGNS[11];
}

export function getWesternZodiacSymbol(month: number, day: number): string {
  return getWesternZodiac(month, day).symbol;
}

export function formatBytesToLabel(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) {
    return `${mb.toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
