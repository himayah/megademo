import { hslToRgb } from '../common/gl-helpers.js';

export type ShapeKind = 'cube' | 'octahedron' | 'pyramid';

export interface Demo05Params {
  shape: ShapeKind;
  rotSpeedX: number;
  rotSpeedY: number;
  bandCount: number;
  baseColor: [number, number, number];
  wireColor: [number, number, number];
  lightDir: [number, number, number];
}

export function generateRandomParams(): Demo05Params {
  const shapes: ShapeKind[] = ['cube', 'octahedron', 'pyramid'];
  const hue = Math.random() * 360;

  const [br, bg, bb] = hslToRgb(hue, 0.6, 0.5);
  const [wr, wg, wb] = hslToRgb((hue + 180) % 360, 0.3, 0.95);

  const lightAngle = Math.random() * Math.PI * 2;
  const lightHeight = 0.4 + Math.random() * 0.6;

  return {
    shape: shapes[Math.floor(Math.random() * shapes.length)],
    rotSpeedX: 0.3 + Math.random() * 0.6,
    rotSpeedY: 0.4 + Math.random() * 0.8,
    bandCount: 3 + Math.floor(Math.random() * 4),
    baseColor: [br / 255, bg / 255, bb / 255],
    wireColor: [wr / 255, wg / 255, wb / 255],
    lightDir: [Math.cos(lightAngle), lightHeight, Math.sin(lightAngle)],
  };
}
