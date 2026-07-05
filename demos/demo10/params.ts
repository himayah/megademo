import { hslToRgb } from '../common/gl-helpers.js';

export interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  spin: number;
}

export interface Demo10Params {
  colorA: [number, number, number];
  colorB: [number, number, number];
  ballCount: number;
  gravity: number;
  restitution: number;
  initialBalls: BallState[];
  bpm: number;
}

export function generateRandomParams(): Demo10Params {
  const hue = Math.random() * 360;
  const ballCount = 5 + Math.floor(Math.random() * 4);
  const initialBalls: BallState[] = [];
  for (let i = 0; i < ballCount; i++) {
    initialBalls.push({
      x: -0.8 + Math.random() * 1.6,
      y: 0.2 + Math.random() * 0.6,
      vx: (Math.random() * 2 - 1) * 0.7,
      vy: 0,
      radius: 0.09 + Math.random() * 0.05,
      spin: (Math.random() * 2 - 1) * 3.0,
    });
  }

  return {
    colorA: hslToRgb(hue, 0.75, 0.55),
    colorB: [255, 255, 255],
    ballCount,
    gravity: 2.6 + Math.random() * 1.4,
    restitution: 0.78 + Math.random() * 0.14,
    initialBalls,
    bpm: 170 + Math.random() * 30,
  };
}
