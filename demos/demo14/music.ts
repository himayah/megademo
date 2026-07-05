import type { AudioHandle } from '../../shared/types.js';
import { playTone, playNoiseHit } from '../common/audio-helpers.js';
import type { Demo14Params } from './params.js';

const LEAD_NOTES = [523.25, 659.25, 783.99, 987.77];

export function startMusic(audioCtx: AudioContext, destination: AudioNode, params: Demo14Params): AudioHandle {
  const master = audioCtx.createGain();
  master.gain.value = 0.34;
  master.connect(destination);

  const stepDuration = 60 / params.bpm / 2;
  let step = 0;
  let nextStepTime = audioCtx.currentTime;
  let nextBoomTime = audioCtx.currentTime + params.burstInterval;
  let timerId: number | undefined;
  let stopped = false;

  function scheduler(): void {
    const horizon = audioCtx.currentTime + 0.2;
    while (nextStepTime < horizon) {
      playTone(audioCtx, master, LEAD_NOTES[step % LEAD_NOTES.length], 'square', nextStepTime, stepDuration * 0.7, 0.16);
      nextStepTime += stepDuration;
      step++;
    }
    while (nextBoomTime < horizon) {
      playNoiseHit(audioCtx, master, nextBoomTime, 0.18, 0.3);
      playTone(audioCtx, master, 110, 'sine', nextBoomTime, 0.2, 0.2);
      nextBoomTime += params.burstInterval;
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
