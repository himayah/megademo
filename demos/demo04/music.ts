import type { AudioHandle } from '../../shared/types.js';
import type { Demo04Params } from './params.js';

const BASS_NOTES = [98.0, 98.0, 116.54, 87.31];

export function startMusic(audioCtx: AudioContext, destination: AudioNode, params: Demo04Params): AudioHandle {
  const master = audioCtx.createGain();
  master.gain.value = 0.36;
  master.connect(destination);

  const stepDuration = 0.3;
  let step = 0;
  let nextStepTime = audioCtx.currentTime;
  let timerId: number | undefined;
  let stopped = false;

  function playFmNote(freq: number, time: number, duration: number): void {
    const carrier = audioCtx.createOscillator();
    const modulator = audioCtx.createOscillator();
    const modGain = audioCtx.createGain();
    const outGain = audioCtx.createGain();

    carrier.type = 'sine';
    carrier.frequency.value = freq;

    modulator.type = 'square';
    modulator.frequency.value = freq * (1.5 + params.distortion * 10);
    modGain.gain.value = freq * 1.5;

    modulator.connect(modGain);
    modGain.connect(carrier.frequency);

    outGain.gain.setValueAtTime(0.0001, time);
    outGain.gain.linearRampToValueAtTime(0.3, time + 0.02);
    outGain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    carrier.connect(outGain);
    outGain.connect(master);

    modulator.start(time);
    carrier.start(time);
    modulator.stop(time + duration + 0.05);
    carrier.stop(time + duration + 0.05);
  }

  function scheduler(): void {
    while (nextStepTime < audioCtx.currentTime + 0.2) {
      playFmNote(BASS_NOTES[step % BASS_NOTES.length], nextStepTime, stepDuration * 0.8);
      nextStepTime += stepDuration;
      step++;
    }
    if (!stopped) {
      timerId = window.setTimeout(scheduler, 60);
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
