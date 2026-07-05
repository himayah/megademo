import type { AudioHandle } from '../../shared/types.js';
import { playTone, playNoiseHit } from '../common/audio-helpers.js';
import type { Demo09Params } from './params.js';

const ARP_NOTES = [261.63, 311.13, 392.0, 466.16, 392.0, 311.13];

export function startMusic(audioCtx: AudioContext, destination: AudioNode, params: Demo09Params): AudioHandle {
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
      playTone(audioCtx, master, ARP_NOTES[step % ARP_NOTES.length], 'sine', nextStepTime, stepDuration * 1.4, 0.24);
      if (step % 3 === 0) {
        playTone(audioCtx, master, ARP_NOTES[step % ARP_NOTES.length] / 2, 'triangle', nextStepTime, stepDuration * 2.2, 0.2);
      }
      if (step % 6 === 4) {
        playNoiseHit(audioCtx, master, nextStepTime, 0.05, 0.15);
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
