import type { AudioHandle } from '../../shared/types.js';
import type { Demo01Params } from './params.js';

const BASS_NOTES = [110.0, 110.0, 146.83, 130.81];
const LEAD_NOTES = [440.0, 523.25, 587.33, 659.25, 587.33, 523.25];

export function startMusic(audioCtx: AudioContext, destination: AudioNode, params: Demo01Params): AudioHandle {
  const master = audioCtx.createGain();
  master.gain.value = 0.4;
  master.connect(destination);

  const stepDuration = 0.22 / Math.max(0.4, params.barSpeed * 0.6 + 0.4);
  let step = 0;
  let nextStepTime = audioCtx.currentTime;
  let timerId: number | undefined;
  let stopped = false;

  function playNote(freq: number, type: OscillatorType, time: number, duration: number, gain: number): void {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gain, time + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    osc.connect(g);
    g.connect(master);
    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  function scheduler(): void {
    while (nextStepTime < audioCtx.currentTime + 0.2) {
      const bass = BASS_NOTES[step % BASS_NOTES.length];
      playNote(bass, 'square', nextStepTime, stepDuration * 0.85, 0.35);
      if (step % 2 === 0) {
        const lead = LEAD_NOTES[(step / 2) % LEAD_NOTES.length];
        playNote(lead, 'triangle', nextStepTime, stepDuration * 1.6, 0.22);
      }
      nextStepTime += stepDuration;
      step++;
    }
    if (!stopped) {
      timerId = window.setTimeout(scheduler, 50);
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
