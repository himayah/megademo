import { hslToRgb } from '../common/gl-helpers.js';

export interface Demo08Params {
  palette: [number, number, number][];
  sparkChance: number;
  decayMin: number;
  decayMax: number;
  simStepsPerFrame: number;
  bpm: number;
}

export function buildFirePalette(hueBase: number): [number, number, number][] {
  const stops: [number, number, number][] = [];
  const count = 32;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    let lightness: number;
    let saturation: number;
    if (t < 0.7) {
      lightness = (t / 0.7) * 0.55;
      saturation = 1.0;
    } else {
      const t2 = (t - 0.7) / 0.3;
      lightness = 0.55 + t2 * 0.45;
      saturation = 1.0 - t2;
    }
    stops.push(hslToRgb(hueBase, saturation, lightness));
  }
  stops[0] = [0, 0, 0];
  return stops;
}

export function generateRandomParams(): Demo08Params {
  const useClassicRed = Math.random() < 0.6;
  const hueBase = useClassicRed ? 12 + Math.random() * 10 : Math.random() * 360;
  return {
    palette: buildFirePalette(hueBase),
    sparkChance: 0.55 + Math.random() * 0.3,
    decayMin: 4 + Math.random() * 3,
    decayMax: 14 + Math.random() * 8,
    simStepsPerFrame: 1 + Math.floor(Math.random() * 2),
    bpm: 165 + Math.random() * 25,
  };
}
