export interface DemoModule {
  name: string;
  resolution: { width: number; height: number };
  /**
   * Connect all audio output to `audioDestination`, never to `audioContext.destination`
   * directly — the player routes every demo's sound through a shared master volume node.
   */
  init(
    gl: WebGLRenderingContext,
    audioContext: AudioContext,
    audioDestination: AudioNode,
    params: any
  ): Promise<void>;
  render(time: number): void;
  dispose(): void;
}

export interface AudioHandle {
  stop(): void;
}
