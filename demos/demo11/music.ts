import type { AudioHandle } from '../../shared/types.js';
import { playTone, playNoiseHit } from '../common/audio-helpers.js';
import type { Demo11Params } from './params.js';

const PAD_NOTES = [220.0, 261.63, 329.63, 392.0];
const ARP_NOTES = [440.0, 523.25, 659.25, 783.99, 659.25, 523.25];

export function startMusic(audioCtx: AudioContext, destination: AudioNode, params: Demo11Params): AudioHandle {
  const master = audioCtx.createGain();
  master.gain.value = 0.3;
  master.connect(destination);

  const stepDuration = 60 / params.bpm / 2;
  let step = 0;
  let nextStepTime = audioCtx.currentTime;
  let timerId: number | undefined;
  let stopped = false;

  function scheduler(): void {
    while (nextStepTime < audioCtx.currentTime + 0.2) {
      playTone(audioCtx, master, ARP_NOTES[step % ARP_NOTES.length], 'triangle', nextStepTime, stepDuration * 0.9, 0.2);
      if (step % 8 === 0) {
        playTone(audioCtx, master, PAD_NOTES[(step / 8) % PAD_NOTES.length], 'sine', nextStepTime, stepDuration * 7, 0.16);
      }
      if (step % 4 === 3) {
        playNoiseHit(audioCtx, master, nextStepTime, 0.04, 0.1);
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
