import { hslToRgb } from '../common/gl-helpers.js';

export interface Demo13Params {
  palette: [number, number, number][];
  segments: number;
  rotationSpeed: number;
  freqA: number;
  freqB: number;
  freqC: number;
  cycleSpeed: number;
  bpm: number;
}

const SEGMENT_CHOICES = [5, 6, 8, 10, 12];

export function generateRandomParams(): Demo13Params {
  const hueBase = Math.random() * 360;
  const palette: [number, number, number][] = [];
  for (let i = 0; i < 8; i++) {
    palette.push(hslToRgb(hueBase + i * (360 / 8), 0.75, 0.5));
  }

  return {
    palette,
    segments: SEGMENT_CHOICES[Math.floor(Math.random() * SEGMENT_CHOICES.length)],
    rotationSpeed: (Math.random() < 0.5 ? -1 : 1) * (0.4 + Math.random() * 0.8),
    freqA: 3 + Math.random() * 4,
    freqB: 3 + Math.random() * 4,
    freqC: 2 + Math.random() * 3,
    cycleSpeed: 0.2 + Math.random() * 0.5,
    bpm: 168 + Math.random() * 28,
  };
}
