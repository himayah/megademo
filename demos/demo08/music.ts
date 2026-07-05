import type { AudioHandle } from '../../shared/types.js';
import { playTone, playNoiseHit } from '../common/audio-helpers.js';
import type { Demo08Params } from './params.js';

const BASS_NOTES = [49.0, 49.0, 61.74, 55.0];

export function startMusic(audioCtx: AudioContext, destination: AudioNode, params: Demo08Params): AudioHandle {
  const master = audioCtx.createGain();
  master.gain.value = 0.4;
  master.connect(destination);

  const stepDuration = 60 / params.bpm / 2;
  let step = 0;
  let nextStepTime = audioCtx.currentTime;
  let timerId: number | undefined;
  let stopped = false;

  function scheduler(): void {
    while (nextStepTime < audioCtx.currentTime + 0.2) {
      if (step % 2 === 0) {
        playTone(audioCtx, master, BASS_NOTES[(step / 2) % BASS_NOTES.length], 'sawtooth', nextStepTime, stepDuration * 1.7, 0.32);
      }
      playNoiseHit(audioCtx, master, nextStepTime, 0.035, 0.12 + Math.random() * 0.08);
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
