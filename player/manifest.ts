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
  { id: 'demo06', importFn: () => import('../demos/demo06/index.js') },
  { id: 'demo07', importFn: () => import('../demos/demo07/index.js') },
  { id: 'demo08', importFn: () => import('../demos/demo08/index.js') },
  { id: 'demo09', importFn: () => import('../demos/demo09/index.js') },
  { id: 'demo10', importFn: () => import('../demos/demo10/index.js') },
  { id: 'demo11', importFn: () => import('../demos/demo11/index.js') },
  { id: 'demo12', importFn: () => import('../demos/demo12/index.js') },
  { id: 'demo13', importFn: () => import('../demos/demo13/index.js') },
  { id: 'demo14', importFn: () => import('../demos/demo14/index.js') },
  { id: 'demo15', importFn: () => import('../demos/demo15/index.js') },
];
