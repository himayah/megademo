import { hslToRgb } from '../common/gl-helpers.js';

export interface Demo01Params {
  palette: [number, number, number][];
  barCount: number;
  barSpeed: number;
  scrollSpeed: number;
  scrollAmplitude: number;
  scrollFreq: number;
  message: string;
}

const MESSAGES = [
  'WELCOME TO THE MEGA DEMO ... GREETINGS TO ALL DEMOSCENERS ... ',
  'CODE + GRAPHICS + MUSIC = DEMO ... ONE LOVE ... ',
  'AMIGA FOREVER ... RESPECT TO THE OLDSCHOOL ... ',
  'THIS SCROLLER PROVES WEBGL1 STILL ROCKS ... ',
];

export function generateRandomParams(): Demo01Params {
  const hueBase = Math.random() * 360;
  const palette: [number, number, number][] = [];
  for (let i = 0; i < 8; i++) {
    palette.push(hslToRgb(hueBase + i * (360 / 8), 0.65 + Math.random() * 0.25, 0.5));
  }

  return {
    palette,
    barCount: 4 + Math.floor(Math.random() * 4),
    barSpeed: 0.4 + Math.random() * 1.4,
    scrollSpeed: 0.6 + Math.random() * 1.4,
    scrollAmplitude: 0.05 + Math.random() * 0.15,
    scrollFreq: 2 + Math.random() * 4,
    message: MESSAGES[Math.floor(Math.random() * MESSAGES.length)],
  };
}
