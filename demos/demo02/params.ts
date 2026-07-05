import { hslToRgb } from '../common/gl-helpers.js';

export interface Demo02Params {
  a: number;
  b: number;
  c: number;
  d: number;
  zoom: number;
  cycleSpeed: number;
  palette: [number, number, number][];
  theme: 'rainbow' | 'fire' | 'ice';
}

function buildPalette(theme: Demo02Params['theme']): [number, number, number][] {
  const colors: [number, number, number][] = [];
  const steps = 64;
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    if (theme === 'rainbow') {
      colors.push(hslToRgb(t * 360, 0.8, 0.55));
    } else if (theme === 'fire') {
      colors.push(hslToRgb(t * 45, 0.9, 0.3 + t * 0.4));
    } else {
      colors.push(hslToRgb(180 + t * 60, 0.7, 0.3 + t * 0.4));
    }
  }
  return colors;
}

export function generateRandomParams(): Demo02Params {
  const themes: Demo02Params['theme'][] = ['rainbow', 'fire', 'ice'];
  const theme = themes[Math.floor(Math.random() * themes.length)];

  return {
    a: 2 + Math.random() * 4,
    b: 2 + Math.random() * 4,
    c: 1 + Math.random() * 3,
    d: 3 + Math.random() * 5,
    zoom: 3 + Math.random() * 4,
    cycleSpeed: 0.05 + Math.random() * 0.2,
    palette: buildPalette(theme),
    theme,
  };
}
