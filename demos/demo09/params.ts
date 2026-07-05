import { hslToRgb } from '../common/gl-helpers.js';

export const METABALL_COUNT = 6;

export interface Demo09Params {
  palette: [number, number, number][];
  freqX: number[];
  freqY: number[];
  phaseX: number[];
  phaseY: number[];
  radius: number[];
  threshold: number;
  cycleSpeed: number;
  bpm: number;
}

export function generateRandomParams(): Demo09Params {
  const hueBase = Math.random() * 360;
  const palette: [number, number, number][] = [];
  for (let i = 0; i < 8; i++) {
    palette.push(hslToRgb(hueBase + i * (360 / 8), 0.7 + Math.random() * 0.25, 0.5));
  }

  const freqX: number[] = [];
  const freqY: number[] = [];
  const phaseX: number[] = [];
  const phaseY: number[] = [];
  const radius: number[] = [];
  for (let i = 0; i < METABALL_COUNT; i++) {
    freqX.push(0.6 + Math.random() * 1.8);
    freqY.push(0.6 + Math.random() * 1.8);
    phaseX.push(Math.random() * Math.PI * 2);
    phaseY.push(Math.random() * Math.PI * 2);
    radius.push(0.09 + Math.random() * 0.08);
  }

  return {
    palette,
    freqX,
    freqY,
    phaseX,
    phaseY,
    radius,
    threshold: 0.9 + Math.random() * 0.4,
    cycleSpeed: 0.15 + Math.random() * 0.35,
    bpm: 160 + Math.random() * 30,
  };
}
