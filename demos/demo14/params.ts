import { hslToRgb } from '../common/gl-helpers.js';

export interface Demo14Params {
  palette: [number, number, number][];
  maxParticles: number;
  particlesPerBurst: number;
  burstInterval: number;
  gravity: number;
  drag: number;
  speedMin: number;
  speedMax: number;
  lifeMin: number;
  lifeMax: number;
  bpm: number;
}

export function generateRandomParams(): Demo14Params {
  const hueBase = Math.random() * 360;
  const palette: [number, number, number][] = [];
  for (let i = 0; i < 6; i++) {
    palette.push(hslToRgb(hueBase + i * (360 / 6) + Math.random() * 20, 0.8, 0.6));
  }

  return {
    palette,
    maxParticles: 360,
    particlesPerBurst: 55 + Math.floor(Math.random() * 30),
    burstInterval: 0.45 + Math.random() * 0.35,
    gravity: 0.7 + Math.random() * 0.4,
    drag: 0.985,
    speedMin: 0.5,
    speedMax: 1.6 + Math.random() * 0.8,
    lifeMin: 0.7,
    lifeMax: 1.3,
    bpm: 168 + Math.random() * 24,
  };
}
