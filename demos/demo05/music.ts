import type { AudioHandle } from '../../shared/types.js';
import type { Demo05Params } from './params.js';

const BASS_PATTERN = [82.41, 82.41, 110.0, 98.0, 82.41, 82.41, 130.81, 110.0];

export function startMusic(audioCtx: AudioContext, destination: AudioNode, params: Demo05Params): AudioHandle {
  const master = audioCtx.createGain();
  master.gain.value = 0.4;
  master.connect(destination);

  const stepDuration = 0.18 / Math.max(0.4, params.rotSpeedY * 0.5 + 0.5);
  let step = 0;
  let nextStepTime = audioCtx.currentTime;
  let timerId: number | undefined;
  let stopped = false;

  function playBass(freq: number, time: number, duration: number): void {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.4, time + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    osc.connect(g);
    g.connect(master);
    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  function playNoiseHit(time: number, duration: number): void {
    const bufferSize = Math.max(1, Math.floor(audioCtx.sampleRate * duration));
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.2, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    noise.connect(g);
    g.connect(master);
    noise.start(time);
    noise.stop(time + duration + 0.01);
  }

  function scheduler(): void {
    while (nextStepTime < audioCtx.currentTime + 0.2) {
      playBass(BASS_PATTERN[step % BASS_PATTERN.length], nextStepTime, stepDuration * 0.7);
      if (step % 4 === 2) {
        playNoiseHit(nextStepTime, 0.06);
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
