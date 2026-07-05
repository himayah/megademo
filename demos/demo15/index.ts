import type { DemoModule, AudioHandle } from '../../shared/types.js';
import { createProgram, createFullscreenQuad, bindFullscreenQuad, makePaletteTexture } from '../common/gl-helpers.js';
import { quadVertexShaderSource, moireFragmentShaderSource } from './shaders.js';
import { generateRandomParams, type Demo15Params } from './params.js';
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
  let params: Demo15Params;

  let aPosition = 0;
  let uAspect: WebGLUniformLocation | null = null;
  let uTime: WebGLUniformLocation | null = null;
  let uFreq1: WebGLUniformLocation | null = null;
  let uFreq2: WebGLUniformLocation | null = null;
  let uSpeed1: WebGLUniformLocation | null = null;
  let uSpeed2: WebGLUniformLocation | null = null;
  let uDriftSpeed: WebGLUniformLocation | null = null;
  let uDriftAmount: WebGLUniformLocation | null = null;
  let uCycleSpeed: WebGLUniformLocation | null = null;
  let uStrobeRate: WebGLUniformLocation | null = null;
  let uStrobeStrength: WebGLUniformLocation | null = null;
  let uPalette: WebGLUniformLocation | null = null;

  return {
    name: 'Moire Rings + Strobe',
    resolution,

    async init(glContext, audioCtx, audioDestination, incomingParams) {
      gl = glContext;
      params =
        incomingParams && Object.keys(incomingParams).length > 0
          ? (incomingParams as Demo15Params)
          : generateRandomParams();

      program = createProgram(gl, quadVertexShaderSource, moireFragmentShaderSource);
      quadBuffer = createFullscreenQuad(gl);
      paletteTexture = makePaletteTexture(gl, params.palette);

      aPosition = gl.getAttribLocation(program, 'aPosition');
      uAspect = gl.getUniformLocation(program, 'uAspect');
      uTime = gl.getUniformLocation(program, 'uTime');
      uFreq1 = gl.getUniformLocation(program, 'uFreq1');
      uFreq2 = gl.getUniformLocation(program, 'uFreq2');
      uSpeed1 = gl.getUniformLocation(program, 'uSpeed1');
      uSpeed2 = gl.getUniformLocation(program, 'uSpeed2');
      uDriftSpeed = gl.getUniformLocation(program, 'uDriftSpeed');
      uDriftAmount = gl.getUniformLocation(program, 'uDriftAmount');
      uCycleSpeed = gl.getUniformLocation(program, 'uCycleSpeed');
      uStrobeRate = gl.getUniformLocation(program, 'uStrobeRate');
      uStrobeStrength = gl.getUniformLocation(program, 'uStrobeStrength');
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
      gl.uniform1f(uFreq1, params.freq1);
      gl.uniform1f(uFreq2, params.freq2);
      gl.uniform1f(uSpeed1, params.speed1);
      gl.uniform1f(uSpeed2, params.speed2);
      gl.uniform1f(uDriftSpeed, params.driftSpeed);
      gl.uniform1f(uDriftAmount, params.driftAmount);
      gl.uniform1f(uCycleSpeed, params.cycleSpeed);
      gl.uniform1f(uStrobeRate, params.strobeRate);
      gl.uniform1f(uStrobeStrength, params.strobeStrength);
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
