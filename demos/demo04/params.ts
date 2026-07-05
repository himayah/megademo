import { hslToRgb } from '../common/gl-helpers.js';

export type BumpPattern = 'blobs' | 'waves';

export interface Demo04Params {
  bumpPattern: BumpPattern;
  bumpCount: number;
  lightRadius: number;
  lightSpeed: number;
  distortion: number;
  baseColorA: [number, number, number];
  baseColorB: [number, number, number];
}

export function generateRandomParams(): Demo04Params {
  const patterns: BumpPattern[] = ['blobs', 'waves'];
  const hue = Math.random() * 360;

  return {
    bumpPattern: patterns[Math.floor(Math.random() * patterns.length)],
    bumpCount: 5 + Math.floor(Math.random() * 6),
    lightRadius: 0.3 + Math.random() * 0.25,
    lightSpeed: 0.4 + Math.random() * 0.8,
    distortion: 0.03 + Math.random() * 0.05,
    baseColorA: hslToRgb(hue, 0.55, 0.35).map((v) => v / 255) as [number, number, number],
    baseColorB: hslToRgb((hue + 40) % 360, 0.55, 0.55).map((v) => v / 255) as [number, number, number],
  };
}
