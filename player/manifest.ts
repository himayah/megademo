import type { DemoModule } from '../shared/types.js';

export interface DemoModuleNamespace {
  default: () => DemoModule;
  generateRandomParams?: () => any;
}

export interface DemoManifestEntry {
  id: string;
  importFn: () => Promise<DemoModuleNamespace>;
}

export const demoManifest: DemoManifestEntry[] = [
  { id: 'demo01', importFn: () => import('../demos/demo01/index.js') },
  { id: 'demo02', importFn: () => import('../demos/demo02/index.js') },
  { id: 'demo03', importFn: () => import('../demos/demo03/index.js') },
  { id: 'demo04', importFn: () => import('../demos/demo04/index.js') },
  { id: 'demo05', importFn: () => import('../demos/demo05/index.js') },
];
