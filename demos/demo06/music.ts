import type { AudioHandle } from '../../shared/types.js';
import { playTone, playNoiseHit } from '../common/audio-helpers.js';
import type { Demo06Params } from './params.js';

const ARP_NOTES = [220.0, 277.18, 329.63, 440.0, 329.63, 277.18];
const BASS_NOTES = [55.0, 55.0, 73.42, 65.41];

export function startMusic(audioCtx: AudioContext, destination: AudioNode, params: Demo06Params): AudioHandle {
  const master = audioCtx.createGain();
  master.gain.value = 0.35;
  master.connect(destination);

  const stepDuration = 60 / params.bpm / 2;
  let step = 0;
  let nextStepTime = audioCtx.currentTime;
  let timerId: number | undefined;
  let stopped = false;

  function scheduler(): void {
    while (nextStepTime < audioCtx.currentTime + 0.2) {
      playTone(audioCtx, master, ARP_NOTES[step % ARP_NOTES.length], 'square', nextStepTime, stepDuration * 0.85, 0.22);
      if (step % 2 === 0) {
        playTone(audioCtx, master, BASS_NOTES[(step / 2) % BASS_NOTES.length], 'sawtooth', nextStepTime, stepDuration * 1.6, 0.28);
      }
      if (step % 8 === 6) {
        playNoiseHit(audioCtx, master, nextStepTime, 0.05, 0.2);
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
