import type { DemoModule, AudioHandle } from '../../shared/types.js';
import {
  createProgram,
  createFullscreenQuad,
  bindFullscreenQuad,
  makePaletteTexture,
  createTextureFromCanvas,
} from '../common/gl-helpers.js';
import {
  quadVertexShaderSource,
  copperFragmentShaderSource,
  scrollerFragmentShaderSource,
} from './shaders.js';
import { generateRandomParams, type Demo01Params } from './params.js';
import { startMusic } from './music.js';

export { generateRandomParams };

function buildScrollerCanvas(message: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = 'bold 40px monospace';
  ctx.fillStyle = '#eafcff';
  ctx.textBaseline = 'middle';
  ctx.fillText(message.repeat(4), 0, canvas.height / 2);
  return canvas;
}

export default function createDemo(): DemoModule {
  let gl: WebGLRenderingContext;
  let copperProgram: WebGLProgram;
  let scrollerProgram: WebGLProgram;
  let quadBuffer: WebGLBuffer;
  let paletteTexture: WebGLTexture;
  let scrollerTexture: WebGLTexture;
  let audioHandle: AudioHandle | null = null;
  let params: Demo01Params;

  let copperAPosition = 0;
  let copperUTime: WebGLUniformLocation | null = null;
  let copperUBarCount: WebGLUniformLocation | null = null;
  let copperUBarSpeed: WebGLUniformLocation | null = null;
  let copperUPalette: WebGLUniformLocation | null = null;

  let scrollerAPosition = 0;
  let scrollerUTime: WebGLUniformLocation | null = null;
  let scrollerUScrollSpeed: WebGLUniformLocation | null = null;
  let scrollerUAmplitude: WebGLUniformLocation | null = null;
  let scrollerUFreq: WebGLUniformLocation | null = null;
  let scrollerUTex: WebGLUniformLocation | null = null;

  return {
    name: 'Copper Bars + Sinus Scroller',
    resolution: { width: 320, height: 200 },

    async init(glContext, audioCtx, audioDestination, incomingParams) {
      gl = glContext;
      params =
        incomingParams && Object.keys(incomingParams).length > 0
          ? (incomingParams as Demo01Params)
          : generateRandomParams();

      copperProgram = createProgram(gl, quadVertexShaderSource, copperFragmentShaderSource);
      scrollerProgram = createProgram(gl, quadVertexShaderSource, scrollerFragmentShaderSource);
      quadBuffer = createFullscreenQuad(gl);
      paletteTexture = makePaletteTexture(gl, params.palette);
      scrollerTexture = createTextureFromCanvas(gl, buildScrollerCanvas(params.message));

      copperAPosition = gl.getAttribLocation(copperProgram, 'aPosition');
      copperUTime = gl.getUniformLocation(copperProgram, 'uTime');
      copperUBarCount = gl.getUniformLocation(copperProgram, 'uBarCount');
      copperUBarSpeed = gl.getUniformLocation(copperProgram, 'uBarSpeed');
      copperUPalette = gl.getUniformLocation(copperProgram, 'uPalette');

      scrollerAPosition = gl.getAttribLocation(scrollerProgram, 'aPosition');
      scrollerUTime = gl.getUniformLocation(scrollerProgram, 'uTime');
      scrollerUScrollSpeed = gl.getUniformLocation(scrollerProgram, 'uScrollSpeed');
      scrollerUAmplitude = gl.getUniformLocation(scrollerProgram, 'uAmplitude');
      scrollerUFreq = gl.getUniformLocation(scrollerProgram, 'uFreq');
      scrollerUTex = gl.getUniformLocation(scrollerProgram, 'uTex');

      audioHandle = startMusic(audioCtx, audioDestination, params);
    },

    render(time) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.disable(gl.DEPTH_TEST);

      gl.useProgram(copperProgram);
      bindFullscreenQuad(gl, quadBuffer, copperAPosition);
      gl.uniform1f(copperUTime, time);
      gl.uniform1f(copperUBarCount, params.barCount);
      gl.uniform1f(copperUBarSpeed, params.barSpeed);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, paletteTexture);
      gl.uniform1i(copperUPalette, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(scrollerProgram);
      bindFullscreenQuad(gl, quadBuffer, scrollerAPosition);
      gl.uniform1f(scrollerUTime, time);
      gl.uniform1f(scrollerUScrollSpeed, params.scrollSpeed);
      gl.uniform1f(scrollerUAmplitude, params.scrollAmplitude);
      gl.uniform1f(scrollerUFreq, params.scrollFreq);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, scrollerTexture);
      gl.uniform1i(scrollerUTex, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.disable(gl.BLEND);
    },

    dispose() {
      audioHandle?.stop();
      gl.deleteProgram(copperProgram);
      gl.deleteProgram(scrollerProgram);
      gl.deleteBuffer(quadBuffer);
      gl.deleteTexture(paletteTexture);
      gl.deleteTexture(scrollerTexture);
    },
  };
}
