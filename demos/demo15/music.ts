import type { AudioHandle } from '../../shared/types.js';
import { playTone, playNoiseHit } from '../common/audio-helpers.js';
import type { Demo15Params } from './params.js';

const BASS_NOTES = [55.0, 55.0, 61.74, 49.0];

export function startMusic(audioCtx: AudioContext, destination: AudioNode, params: Demo15Params): AudioHandle {
  const master = audioCtx.createGain();
  master.gain.value = 0.36;
  master.connect(destination);

  const stepDuration = 60 / params.bpm / 2;
  let step = 0;
  let nextStepTime = audioCtx.currentTime;
  let timerId: number | undefined;
  let stopped = false;

  function scheduler(): void {
    while (nextStepTime < audioCtx.currentTime + 0.2) {
      playTone(audioCtx, master, BASS_NOTES[step % BASS_NOTES.length], 'square', nextStepTime, stepDuration * 0.75, 0.3);
      if (step % 2 === 1) {
        playNoiseHit(audioCtx, master, nextStepTime, 0.04, 0.2);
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
