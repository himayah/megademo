import type { AudioHandle } from '../../shared/types.js';
import { playTone, playNoiseHit } from '../common/audio-helpers.js';
import type { Demo13Params } from './params.js';

const ARP_NOTES = [329.63, 392.0, 493.88, 587.33, 493.88, 392.0, 293.66, 392.0];

export function startMusic(audioCtx: AudioContext, destination: AudioNode, params: Demo13Params): AudioHandle {
  const master = audioCtx.createGain();
  master.gain.value = 0.32;
  master.connect(destination);

  const stepDuration = 60 / params.bpm / 2;
  let step = 0;
  let nextStepTime = audioCtx.currentTime;
  let timerId: number | undefined;
  let stopped = false;

  function scheduler(): void {
    while (nextStepTime < audioCtx.currentTime + 0.2) {
      playTone(audioCtx, master, ARP_NOTES[step % ARP_NOTES.length], 'square', nextStepTime, stepDuration * 0.8, 0.2);
      if (step % 4 === 0) {
        playTone(audioCtx, master, ARP_NOTES[step % ARP_NOTES.length] / 2, 'sine', nextStepTime, stepDuration * 3.6, 0.18);
      }
      if (step % 8 === 4) {
        playNoiseHit(audioCtx, master, nextStepTime, 0.04, 0.14);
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
