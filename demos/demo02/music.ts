import type { AudioHandle } from '../../shared/types.js';
import type { Demo02Params } from './params.js';

const CHORD_ROOTS = [130.81, 146.83, 164.81, 174.61];

export function startMusic(audioCtx: AudioContext, destination: AudioNode, params: Demo02Params): AudioHandle {
  const master = audioCtx.createGain();
  master.gain.value = 0.34;
  master.connect(destination);

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 600;
  filter.Q.value = 6;
  filter.connect(master);

  const lfo = audioCtx.createOscillator();
  lfo.frequency.value = 0.1 + params.cycleSpeed;
  const lfoGain = audioCtx.createGain();
  lfoGain.gain.value = 400;
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);
  lfo.start();

  const chordDuration = 4;
  let chordIndex = 0;
  let nextChordTime = audioCtx.currentTime;
  let timerId: number | undefined;
  let stopped = false;

  function playChord(root: number, time: number, duration: number): void {
    [1, 1.5, 2].forEach((ratio, i) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = i === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.value = root * ratio;
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(0.32 / (i + 1), time + 0.5);
      g.gain.linearRampToValueAtTime(0.0001, time + duration);
      osc.connect(g);
      g.connect(filter);
      osc.start(time);
      osc.stop(time + duration + 0.05);
    });
  }

  function scheduler(): void {
    while (nextChordTime < audioCtx.currentTime + 0.5) {
      const root = CHORD_ROOTS[chordIndex % CHORD_ROOTS.length];
      playChord(root, nextChordTime, chordDuration);
      nextChordTime += chordDuration;
      chordIndex++;
    }
    if (!stopped) {
      timerId = window.setTimeout(scheduler, 200);
    }
  }

  scheduler();

  return {
    stop(): void {
      stopped = true;
      if (timerId !== undefined) window.clearTimeout(timerId);
      lfo.stop();
      lfo.disconnect();
      lfoGain.disconnect();
      filter.disconnect();
      master.disconnect();
    },
  };
}
