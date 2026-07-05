import { hslToRgb } from '../common/gl-helpers.js';

export type LogoShape = 'star' | 'diamond' | 'triangle';

export interface Demo03Params {
  starCount: number;
  starSpeed: number;
  starTint: [number, number, number];
  logoShape: LogoShape;
  logoRotationSpeed: number;
  logoScale: number;
  logoColor: [number, number, number];
}

export function generateRandomParams(): Demo03Params {
  const shapes: LogoShape[] = ['star', 'diamond', 'triangle'];
  const tintHue = Math.random() * 360;
  const logoHue = (tintHue + 120 + Math.random() * 120) % 360;

  const [tr, tg, tb] = hslToRgb(tintHue, 0.3, 0.9);
  const [lr, lg, lb] = hslToRgb(logoHue, 0.8, 0.6);

  return {
    starCount: 150 + Math.floor(Math.random() * 200),
    starSpeed: 0.25 + Math.random() * 0.6,
    starTint: [tr / 255, tg / 255, tb / 255],
    logoShape: shapes[Math.floor(Math.random() * shapes.length)],
    logoRotationSpeed: 0.3 + Math.random() * 1.2,
    logoScale: 0.35 + Math.random() * 0.25,
    logoColor: [lr / 255, lg / 255, lb / 255],
  };
}
