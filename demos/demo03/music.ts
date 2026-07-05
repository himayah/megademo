import type { AudioHandle } from '../../shared/types.js';
import type { Demo03Params } from './params.js';

const ARP_NOTES = [220.0, 261.63, 329.63, 392.0, 329.63, 261.63];

export function startMusic(audioCtx: AudioContext, destination: AudioNode, params: Demo03Params): AudioHandle {
  const master = audioCtx.createGain();
  master.gain.value = 0.3;

  const delay = audioCtx.createDelay(1.0);
  delay.delayTime.value = 0.28;
  const feedback = audioCtx.createGain();
  feedback.gain.value = 0.35;
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(master);
  master.connect(destination);

  const stepDuration = 0.16 / Math.max(0.3, params.starSpeed);
  let step = 0;
  let nextStepTime = audioCtx.currentTime;
  let timerId: number | undefined;
  let stopped = false;

  function playNote(freq: number, time: number, duration: number): void {
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.value = freq;
    osc2.frequency.value = freq * 1.008;
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.34, time + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    osc1.connect(g);
    osc2.connect(g);
    g.connect(delay);
    g.connect(master);
    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + duration + 0.02);
    osc2.stop(time + duration + 0.02);
  }

  function scheduler(): void {
    while (nextStepTime < audioCtx.currentTime + 0.2) {
      playNote(ARP_NOTES[step % ARP_NOTES.length], nextStepTime, stepDuration * 0.9);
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
      delay.disconnect();
      feedback.disconnect();
      master.disconnect();
    },
  };
}
