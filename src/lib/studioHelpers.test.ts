import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  formatBarsBeats,
  computeEffectiveStudioGain,
  getWesternZodiacSymbol,
  formatBytesToLabel,
} = require('./studioHelpers.ts') as {
  formatBarsBeats: (currentTimeSec: number, bpm: number) => string;
  computeEffectiveStudioGain: (
    baseVolume: number,
    activeTrackId: string,
    mutedTracks: Record<string, boolean>,
    soloTrackId: string | null
  ) => number;
  getWesternZodiacSymbol: (month: number, day: number) => string;
  formatBytesToLabel: (bytes: number) => string;
};

test('formatBarsBeats reflects actual track BPM instead of hardcoded 120 BPM', () => {
  // At 120 BPM, 2 seconds = 4 beats = start of bar 2
  assert.equal(formatBarsBeats(2, 120), '002 . 1 . 1 . 000');
  // At 60 BPM, 2 seconds = 2 beats = bar 1, beat 3
  assert.equal(formatBarsBeats(2, 60), '001 . 3 . 1 . 000');
  // At 180 BPM, 2 seconds = 6 beats = bar 2, beat 3
  assert.equal(formatBarsBeats(2, 180), '002 . 3 . 1 . 000');
});

test('computeEffectiveStudioGain applies track mute and solo isolation accurately', () => {
  assert.equal(computeEffectiveStudioGain(0.8, 't1', {}, null), 0.8);
  assert.equal(computeEffectiveStudioGain(0.8, 't1', { t1: true }, null), 0);
  assert.equal(computeEffectiveStudioGain(0.8, 't1', { t2: true }, null), 0.8);
  assert.equal(computeEffectiveStudioGain(0.8, 't1', {}, 't2'), 0);
  assert.equal(computeEffectiveStudioGain(0.8, 't1', {}, 't1'), 0.8);
  assert.equal(computeEffectiveStudioGain(0.8, 't1', { t1: true }, 't1'), 0);
});

test('getWesternZodiacSymbol returns accurate zodiac symbols across all seasons', () => {
  assert.equal(getWesternZodiacSymbol(4, 10), '♈'); // Aries
  assert.equal(getWesternZodiacSymbol(7, 15), '♋'); // Cancer
  assert.equal(getWesternZodiacSymbol(12, 25), '♑'); // Capricorn (year wrap)
  assert.equal(getWesternZodiacSymbol(1, 10), '♑'); // Capricorn (Jan)
  assert.equal(getWesternZodiacSymbol(11, 25), '♐'); // Sagittarius
});

test('formatBytesToLabel formats file byte lengths accurately', () => {
  assert.equal(formatBytesToLabel(4802725), '4.6 MB');
  assert.equal(formatBytesToLabel(2018801), '1.9 MB');
  assert.equal(formatBytesToLabel(51200), '50 KB');
});
