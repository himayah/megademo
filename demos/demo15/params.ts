import { hslToRgb } from '../common/gl-helpers.js';

export interface Demo15Params {
  palette: [number, number, number][];
  freq1: number;
  freq2: number;
  speed1: number;
  speed2: number;
  driftSpeed: number;
  driftAmount: number;
  cycleSpeed: number;
  strobeRate: number;
  strobeStrength: number;
  bpm: number;
}

export function generateRandomParams(): Demo15Params {
  const hueBase = Math.random() * 360;
  const palette: [number, number, number][] = [];
  for (let i = 0; i < 8; i++) {
    palette.push(hslToRgb(hueBase + i * (360 / 8), 0.8, 0.55));
  }

  return {
    palette,
    freq1: 26 + Math.random() * 16,
    freq2: 26 + Math.random() * 16,
    speed1: 2 + Math.random() * 3,
    speed2: -(2 + Math.random() * 3),
    driftSpeed: 0.3 + Math.random() * 0.5,
    driftAmount: 0.15 + Math.random() * 0.15,
    cycleSpeed: 0.2 + Math.random() * 0.4,
    strobeRate: 2.5 + Math.random() * 2.5,
    strobeStrength: 0.35 + Math.random() * 0.25,
    bpm: 170 + Math.random() * 30,
  };
}
