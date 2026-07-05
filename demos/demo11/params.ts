import { hslToRgb } from '../common/gl-helpers.js';

export interface Demo11Params {
  bobColors: [number, number, number][];
  bobCount: number;
  freqX: number[];
  freqY: number[];
  phaseX: number[];
  phaseY: number[];
  ampX: number[];
  ampY: number[];
  fadeAmount: number;
  bpm: number;
}

export function generateRandomParams(): Demo11Params {
  const hueBase = Math.random() * 360;
  const bobCount = 5 + Math.floor(Math.random() * 4);
  const bobColors: [number, number, number][] = [];
  const freqX: number[] = [];
  const freqY: number[] = [];
  const phaseX: number[] = [];
  const phaseY: number[] = [];
  const ampX: number[] = [];
  const ampY: number[] = [];

  for (let i = 0; i < bobCount; i++) {
    bobColors.push(hslToRgb(hueBase + i * (360 / bobCount), 0.85, 0.55));
    freqX.push(0.5 + Math.random() * 2.0);
    freqY.push(0.5 + Math.random() * 2.0);
    phaseX.push(Math.random() * Math.PI * 2);
    phaseY.push(Math.random() * Math.PI * 2);
    ampX.push(0.4 + Math.random() * 0.4);
    ampY.push(0.3 + Math.random() * 0.35);
  }

  return {
    bobColors,
    bobCount,
    freqX,
    freqY,
    phaseX,
    phaseY,
    ampX,
    ampY,
    fadeAmount: 0.08 + Math.random() * 0.08,
    bpm: 150 + Math.random() * 30,
  };
}
