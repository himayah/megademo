import type { DemoModule, AudioHandle } from '../../shared/types.js';
import { createProgram, createFullscreenQuad, bindFullscreenQuad, makePaletteTexture } from '../common/gl-helpers.js';
import { quadVertexShaderSource, metaballFragmentShaderSource } from './shaders.js';
import { generateRandomParams, METABALL_COUNT, type Demo09Params } from './params.js';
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
  let params: Demo09Params;

  const centers = new Float32Array(METABALL_COUNT * 2);
  const radii = new Float32Array(METABALL_COUNT);

  let aPosition = 0;
  let uAspect: WebGLUniformLocation | null = null;
  let uTime: WebGLUniformLocation | null = null;
  let uCycleSpeed: WebGLUniformLocation | null = null;
  let uCenters: WebGLUniformLocation | null = null;
  let uRadii: WebGLUniformLocation | null = null;
  let uThreshold: WebGLUniformLocation | null = null;
  let uPalette: WebGLUniformLocation | null = null;

  return {
    name: 'Metaballs',
    resolution,

    async init(glContext, audioCtx, audioDestination, incomingParams) {
      gl = glContext;
      params =
        incomingParams && Object.keys(incomingParams).length > 0
          ? (incomingParams as Demo09Params)
          : generateRandomParams();

      program = createProgram(gl, quadVertexShaderSource, metaballFragmentShaderSource);
      quadBuffer = createFullscreenQuad(gl);
      paletteTexture = makePaletteTexture(gl, params.palette);

      for (let i = 0; i < METABALL_COUNT; i++) radii[i] = params.radius[i];

      aPosition = gl.getAttribLocation(program, 'aPosition');
      uAspect = gl.getUniformLocation(program, 'uAspect');
      uTime = gl.getUniformLocation(program, 'uTime');
      uCycleSpeed = gl.getUniformLocation(program, 'uCycleSpeed');
      uCenters = gl.getUniformLocation(program, 'uCenters');
      uRadii = gl.getUniformLocation(program, 'uRadii');
      uThreshold = gl.getUniformLocation(program, 'uThreshold');
      uPalette = gl.getUniformLocation(program, 'uPalette');

      audioHandle = startMusic(audioCtx, audioDestination, params);
    },

    render(time) {
      for (let i = 0; i < METABALL_COUNT; i++) {
        centers[i * 2 + 0] = Math.sin(time * params.freqX[i] + params.phaseX[i]) * 0.5 * aspect;
        centers[i * 2 + 1] = Math.cos(time * params.freqY[i] + params.phaseY[i]) * 0.4;
      }

      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);

      gl.useProgram(program);
      bindFullscreenQuad(gl, quadBuffer, aPosition);
      gl.uniform1f(uAspect, aspect);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uCycleSpeed, params.cycleSpeed);
      gl.uniform2fv(uCenters, centers);
      gl.uniform1fv(uRadii, radii);
      gl.uniform1f(uThreshold, params.threshold);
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
