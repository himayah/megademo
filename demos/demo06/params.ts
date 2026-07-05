import { hslToRgb } from '../common/gl-helpers.js';

export interface Demo06Params {
  colorA: [number, number, number];
  colorB: [number, number, number];
  rotSpeed: number;
  zoomSpeed: number;
  baseZoom: number;
  tileCount: number;
  bpm: number;
}

export function generateRandomParams(): Demo06Params {
  const hue = Math.random() * 360;
  return {
    colorA: hslToRgb(hue, 0.75, 0.5),
    colorB: hslToRgb(hue + 150 + Math.random() * 60, 0.75, 0.55),
    rotSpeed: 0.8 + Math.random() * 1.6,
    zoomSpeed: 0.6 + Math.random() * 1.4,
    baseZoom: 3 + Math.random() * 3,
    tileCount: 6 + Math.floor(Math.random() * 4),
    bpm: 168 + Math.random() * 24,
  };
}
