import type { DemoModule } from '../shared/types.js';
import { pickRandomEntry, loadDemo } from './DemoLoader.js';
import { demoManifest, type DemoManifestEntry } from './manifest.js';

const AUTO_CYCLE = true;
const AUTO_CYCLE_SECONDS = 25;
const MAX_CONSECUTIVE_FAILURES = 3;
const VOLUME_STORAGE_KEY = 'megademo.masterVolume';
const DEFAULT_VOLUME_PERCENT = 100;

const canvas = document.getElementById('demo-canvas') as HTMLCanvasElement;
const startOverlay = document.getElementById('start-overlay') as HTMLDivElement;
const errorOverlay = document.getElementById('error-overlay') as HTMLDivElement;
const contextMenu = document.getElementById('context-menu') as HTMLDivElement;
const contextMenuTitle = document.getElementById('context-menu-title') as HTMLDivElement;
const volumeSlider = document.getElementById('volume-slider') as HTMLInputElement;
const volumeValueLabel = document.getElementById('volume-value') as HTMLSpanElement;

let gl: WebGLRenderingContext | null = null;
let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let currentDemo: DemoModule | null = null;
let currentEntryId: string | undefined;
let demoStartTime = 0;
let cycleTimer: number | undefined;
let contextLost = false;
let consecutiveFailures = 0;

function showStatus(message: string): void {
  console.error(message);
  errorOverlay.textContent = message;
  errorOverlay.style.display = 'flex';
}

function hideStatus(): void {
  errorOverlay.style.display = 'none';
}

function getQueryParam(name: string): string | null {
  return new URLSearchParams(window.location.search).get(name);
}

function loadStoredVolumePercent(): number {
  const raw = window.localStorage.getItem(VOLUME_STORAGE_KEY);
  const parsed = raw !== null ? Number(raw) : NaN;
  return Number.isFinite(parsed) ? Math.min(150, Math.max(0, parsed)) : DEFAULT_VOLUME_PERCENT;
}

function applyVolumePercent(percent: number): void {
  if (!masterGain) return;
  masterGain.gain.value = percent / 100;
  volumeSlider.value = String(percent);
  volumeValueLabel.textContent = `${percent}%`;
  window.localStorage.setItem(VOLUME_STORAGE_KEY, String(percent));
}

function initGlContext(): WebGLRenderingContext {
  const context =
    (canvas.getContext('webgl', { alpha: false, antialias: false }) as WebGLRenderingContext | null) ??
    (canvas.getContext('experimental-webgl', { alpha: false, antialias: false }) as WebGLRenderingContext | null);
  if (!context) {
    throw new Error('WebGL1 is not supported in this browser.');
  }
  return context;
}

function resizeCanvasToDemo(width: number, height: number): void {
  canvas.width = width;
  canvas.height = height;
  const scale = Math.max(
    1,
    Math.floor(Math.min(window.innerWidth / width, window.innerHeight / height))
  );
  canvas.style.width = `${width * scale}px`;
  canvas.style.height = `${height * scale}px`;
}

function disposeCurrentDemo(): void {
  if (!currentDemo) return;
  try {
    currentDemo.dispose();
  } catch (err) {
    console.error('Error disposing previous demo:', err);
  }
  currentDemo = null;
  resetVertexAttribState();
}

/**
 * A demo that enables more vertex attribute locations than the next one uses
 * (e.g. demo05's per-vertex normal attribute) leaves WebGL's enabled/disabled
 * attrib-array state dangling. If a later demo's drawArrays call runs with an
 * enabled attribute that has no buffer bound, the draw silently fails
 * (INVALID_OPERATION) and the canvas goes black. Disable every slot between
 * demos so no demo has to know what the previous one touched.
 */
function resetVertexAttribState(): void {
  if (!gl) return;
  const maxAttribs = gl.getParameter(gl.MAX_VERTEX_ATTRIBS) as number;
  for (let i = 0; i < maxAttribs; i++) {
    gl.disableVertexAttribArray(i);
  }
}

function armAutoCycle(): void {
  if (!AUTO_CYCLE) return;
  if (cycleTimer !== undefined) window.clearTimeout(cycleTimer);
  cycleTimer = window.setTimeout(() => {
    void switchTo();
  }, AUTO_CYCLE_SECONDS * 1000);
}

function disarmAutoCycle(): void {
  if (cycleTimer !== undefined) window.clearTimeout(cycleTimer);
  cycleTimer = undefined;
}

async function switchTo(entryId?: string): Promise<void> {
  if (!gl || !audioCtx || !masterGain || contextLost) return;

  disposeCurrentDemo();

  const entry: DemoManifestEntry =
    (entryId && demoManifest.find((candidate) => candidate.id === entryId)) ||
    pickRandomEntry(currentEntryId);

  try {
    const mod = await loadDemo(entry);
    const demo = mod.default();
    const params = mod.generateRandomParams ? mod.generateRandomParams() : {};

    resizeCanvasToDemo(demo.resolution.width, demo.resolution.height);
    await demo.init(gl, audioCtx, masterGain, params);

    currentDemo = demo;
    currentEntryId = entry.id;
    demoStartTime = performance.now();
    consecutiveFailures = 0;
    hideStatus();
    armAutoCycle();
  } catch (err) {
    consecutiveFailures++;
    console.error(`Failed to load demo "${entry.id}":`, err);
    if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
      disarmAutoCycle();
      showStatus(
        `Failed to load demo "${entry.id}" ${consecutiveFailures} times in a row:\n${err instanceof Error ? err.message : String(err)}`
      );
    } else {
      window.setTimeout(() => void switchTo(), 300);
    }
  }
}

function renderLoop(): void {
  if (currentDemo && gl && !contextLost) {
    const time = (performance.now() - demoStartTime) / 1000;
    try {
      currentDemo.render(time);
    } catch (err) {
      console.error(`Render error in "${currentEntryId}":`, err);
      disarmAutoCycle();
      disposeCurrentDemo();
      consecutiveFailures++;
      if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
        showStatus(
          `Demo "${currentEntryId}" failed to render ${consecutiveFailures} times in a row:\n${err instanceof Error ? err.message : String(err)}`
        );
      } else {
        window.setTimeout(() => void switchTo(), 300);
      }
    }
  }
  requestAnimationFrame(renderLoop);
}

function handleContextLost(event: Event): void {
  event.preventDefault();
  contextLost = true;
  disarmAutoCycle();
  disposeCurrentDemo();
  showStatus('GPU context lost. Attempting to reconnect...');
}

function handleContextRestored(): void {
  contextLost = false;
  consecutiveFailures = 0;
  hideStatus();
  void switchTo();
}

function positionContextMenu(x: number, y: number): void {
  const menuWidth = contextMenu.offsetWidth || 220;
  const menuHeight = contextMenu.offsetHeight || 100;
  const left = Math.min(x, window.innerWidth - menuWidth - 8);
  const top = Math.min(y, window.innerHeight - menuHeight - 8);
  contextMenu.style.left = `${Math.max(8, left)}px`;
  contextMenu.style.top = `${Math.max(8, top)}px`;
}

function openContextMenu(x: number, y: number): void {
  contextMenuTitle.textContent = currentDemo ? currentDemo.name : '(no demo running)';
  if (masterGain) {
    const percent = Math.round(masterGain.gain.value * 100);
    volumeSlider.value = String(percent);
    volumeValueLabel.textContent = `${percent}%`;
  }
  contextMenu.style.display = 'block';
  positionContextMenu(x, y);
}

function closeContextMenu(): void {
  contextMenu.style.display = 'none';
}

window.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  openContextMenu(event.clientX, event.clientY);
});

document.addEventListener('click', (event) => {
  if (contextMenu.style.display === 'block' && !contextMenu.contains(event.target as Node)) {
    closeContextMenu();
  }
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeContextMenu();
});

volumeSlider.addEventListener('input', () => {
  applyVolumePercent(Number(volumeSlider.value));
});

async function start(): Promise<void> {
  startOverlay.removeEventListener('click', start);
  window.removeEventListener('keydown', start);
  startOverlay.style.display = 'none';

  try {
    audioCtx = new (window.AudioContext ?? (window as any).webkitAudioContext)();
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }
    masterGain = audioCtx.createGain();
    masterGain.connect(audioCtx.destination);
    applyVolumePercent(loadStoredVolumePercent());
  } catch (err) {
    showStatus(`Failed to initialize audio:\n${err instanceof Error ? err.message : String(err)}`);
    return;
  }

  try {
    gl = initGlContext();
  } catch (err) {
    showStatus(err instanceof Error ? err.message : String(err));
    return;
  }

  canvas.addEventListener('webglcontextlost', handleContextLost, false);
  canvas.addEventListener('webglcontextrestored', handleContextRestored, false);

  window.addEventListener('resize', () => {
    if (currentDemo) {
      resizeCanvasToDemo(currentDemo.resolution.width, currentDemo.resolution.height);
    }
  });

  const forcedDemoId = getQueryParam('demo');
  await switchTo(forcedDemoId ?? undefined);

  requestAnimationFrame(renderLoop);
}

startOverlay.addEventListener('click', start, { once: true });
window.addEventListener('keydown', start, { once: true });
