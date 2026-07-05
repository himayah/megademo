import { demoManifest, type DemoManifestEntry, type DemoModuleNamespace } from './manifest.js';

export function pickRandomEntry(excludeId?: string): DemoManifestEntry {
  const candidates = excludeId
    ? demoManifest.filter((entry) => entry.id !== excludeId)
    : demoManifest;
  const pool = candidates.length > 0 ? candidates : demoManifest;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function loadDemo(entry: DemoManifestEntry): Promise<DemoModuleNamespace> {
  return entry.importFn();
}
