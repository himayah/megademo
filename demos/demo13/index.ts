import type { DemoModule, AudioHandle } from '../../shared/types.js';
import { createProgram, createFullscreenQuad, bindFullscreenQuad, makePaletteTexture } from '../common/gl-helpers.js';
import { quadVertexShaderSource, kaleidoscopeFragmentShaderSource } from './shaders.js';
import { generateRandomParams, type Demo13Params } from './params.js';
import { startMusic } from './music.js';

export { generateRandomParams };

export default function createDemo(): DemoModule {
  const resolution = { width: 320, height: 200 };
  const aspect = resolution.width / resolution.height;

  let gl: WebGLRenderingContext;
  let program: WebGLProgram;
  let quadBuffer: WebGLBuffer;
  let paletteTexture: WebGLTexture;
  let audioHandle: AudioHandle | null = null;
  let params: Demo13Params;

  let aPosition = 0;
  let uAspect: WebGLUniformLocation | null = null;
  let uTime: WebGLUniformLocation | null = null;
  let uSegments: WebGLUniformLocation | null = null;
  let uRotationSpeed: WebGLUniformLocation | null = null;
  let uFreqA: WebGLUniformLocation | null = null;
  let uFreqB: WebGLUniformLocation | null = null;
  let uFreqC: WebGLUniformLocation | null = null;
  let uCycleSpeed: WebGLUniformLocation | null = null;
  let uPalette: WebGLUniformLocation | null = null;

  return {
    name: 'Kaleidoscope',
    resolution,

    async init(glContext, audioCtx, audioDestination, incomingParams) {
      gl = glContext;
      params =
        incomingParams && Object.keys(incomingParams).length > 0
          ? (incomingParams as Demo13Params)
          : generateRandomParams();

      program = createProgram(gl, quadVertexShaderSource, kaleidoscopeFragmentShaderSource);
      quadBuffer = createFullscreenQuad(gl);
      paletteTexture = makePaletteTexture(gl, params.palette);

      aPosition = gl.getAttribLocation(program, 'aPosition');
      uAspect = gl.getUniformLocation(program, 'uAspect');
      uTime = gl.getUniformLocation(program, 'uTime');
      uSegments = gl.getUniformLocation(program, 'uSegments');
      uRotationSpeed = gl.getUniformLocation(program, 'uRotationSpeed');
      uFreqA = gl.getUniformLocation(program, 'uFreqA');
      uFreqB = gl.getUniformLocation(program, 'uFreqB');
      uFreqC = gl.getUniformLocation(program, 'uFreqC');
      uCycleSpeed = gl.getUniformLocation(program, 'uCycleSpeed');
      uPalette = gl.getUniformLocation(program, 'uPalette');

      audioHandle = startMusic(audioCtx, audioDestination, params);
    },

    render(time) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);

      gl.useProgram(program);
      bindFullscreenQuad(gl, quadBuffer, aPosition);
      gl.uniform1f(uAspect, aspect);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uSegments, params.segments);
      gl.uniform1f(uRotationSpeed, params.rotationSpeed);
      gl.uniform1f(uFreqA, params.freqA);
      gl.uniform1f(uFreqB, params.freqB);
      gl.uniform1f(uFreqC, params.freqC);
      gl.uniform1f(uCycleSpeed, params.cycleSpeed);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, paletteTexture);
      gl.uniform1i(uPalette, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },

    dispose() {
      audioHandle?.stop();
      gl.deleteProgram(program);
      gl.deleteBuffer(quadBuffer);
      gl.deleteTexture(paletteTexture);
    },
  };
}
