import { hslToRgb } from '../common/gl-helpers.js';

export interface Demo12Params {
  floorColorA: [number, number, number];
  floorColorB: [number, number, number];
  skyColorTop: [number, number, number];
  skyColorBottom: [number, number, number];
  speed: number;
  strafeSpeed: number;
  strafeAmount: number;
  cellScale: number;
  horizonY: number;
  bpm: number;
}

export function generateRandomParams(): Demo12Params {
  const hue = Math.random() * 360;
  return {
    floorColorA: hslToRgb(hue, 0.6, 0.32),
    floorColorB: hslToRgb(hue, 0.6, 0.14),
    skyColorTop: hslToRgb(hue + 180, 0.7, 0.55),
    skyColorBottom: hslToRgb(hue + 180, 0.5, 0.2),
    speed: 2.2 + Math.random() * 2.2,
    strafeSpeed: 0.5 + Math.random() * 0.8,
    strafeAmount: 0.6 + Math.random() * 1.0,
    cellScale: 0.7 + Math.random() * 0.6,
    horizonY: 0.05 + Math.random() * 0.15,
    bpm: 172 + Math.random() * 26,
  };
}
