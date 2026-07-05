import type { AudioHandle } from '../../shared/types.js';
import { playTone, playNoiseHit } from '../common/audio-helpers.js';
import type { Demo12Params } from './params.js';

const BASS_NOTES = [73.42, 73.42, 87.31, 82.41, 73.42, 73.42, 98.0, 87.31];

export function startMusic(audioCtx: AudioContext, destination: AudioNode, params: Demo12Params): AudioHandle {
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
      playTone(audioCtx, master, BASS_NOTES[step % BASS_NOTES.length], 'sawtooth', nextStepTime, stepDuration * 0.85, 0.3);
      if (step % 2 === 0) {
        playNoiseHit(audioCtx, master, nextStepTime, 0.03, 0.16);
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
