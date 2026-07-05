import type { AudioHandle } from '../../shared/types.js';
import { playTone, playNoiseHit } from '../common/audio-helpers.js';
import type { Demo07Params } from './params.js';

const BASS_NOTES = [65.41, 65.41, 98.0, 87.31, 65.41, 65.41, 73.42, 82.41];
const LEAD_NOTES = [523.25, 659.25, 783.99, 659.25];

export function startMusic(audioCtx: AudioContext, destination: AudioNode, params: Demo07Params): AudioHandle {
  const master = audioCtx.createGain();
  master.gain.value = 0.38;
  master.connect(destination);

  const stepDuration = 60 / params.bpm / 2;
  let step = 0;
  let nextStepTime = audioCtx.currentTime;
  let timerId: number | undefined;
  let stopped = false;

  function scheduler(): void {
    while (nextStepTime < audioCtx.currentTime + 0.2) {
      playTone(audioCtx, master, BASS_NOTES[step % BASS_NOTES.length], 'sawtooth', nextStepTime, stepDuration * 0.9, 0.3);
      if (step % 4 === 0) {
        playTone(audioCtx, master, LEAD_NOTES[(step / 4) % LEAD_NOTES.length], 'square', nextStepTime, stepDuration * 3.5, 0.14);
      }
      if (step % 4 === 2) {
        playNoiseHit(audioCtx, master, nextStepTime, 0.08, 0.22);
      }
      nextStepTime += stepDuration;
      step++;
    }
    if (!stopped) {
      timerId = window.setTimeout(scheduler, 40);
    }
  }

  scheduler();

  return {
    stop(): void {
      stopped = true;
      if (timerId !== undefined) window.clearTimeout(timerId);
      master.disconnect();
    },
  };
}
