import { hslToRgb } from '../common/gl-helpers.js';

export interface Demo07Params {
  colorA: [number, number, number];
  colorB: [number, number, number];
  spinSpeed: number;
  moveSpeed: number;
  depthScale: number;
  ringCount: number;
  bpm: number;
}

export function generateRandomParams(): Demo07Params {
  const hue = Math.random() * 360;
  return {
    colorA: hslToRgb(hue, 0.7, 0.45),
    colorB: hslToRgb(hue + 180, 0.7, 0.55),
    spinSpeed: (Math.random() < 0.5 ? -1 : 1) * (0.3 + Math.random() * 0.6),
    moveSpeed: 1.4 + Math.random() * 1.8,
    depthScale: 3 + Math.random() * 3,
    ringCount: 6 + Math.floor(Math.random() * 6),
    bpm: 170 + Math.random() * 30,
  };
}
