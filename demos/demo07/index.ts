import type { DemoModule, AudioHandle } from '../../shared/types.js';
import { createProgram, createFullscreenQuad, bindFullscreenQuad } from '../common/gl-helpers.js';
import { quadVertexShaderSource, tunnelFragmentShaderSource } from './shaders.js';
import { generateRandomParams, type Demo07Params } from './params.js';
import { startMusic } from './music.js';

export { generateRandomParams };

export default function createDemo(): DemoModule {
  const resolution = { width: 320, height: 200 };
  const aspect = resolution.width / resolution.height;

  let gl: WebGLRenderingContext;
  let program: WebGLProgram;
  let quadBuffer: WebGLBuffer;
  let audioHandle: AudioHandle | null = null;
  let params: Demo07Params;

  let aPosition = 0;
  let uTime: WebGLUniformLocation | null = null;
  let uAspect: WebGLUniformLocation | null = null;
  let uSpinSpeed: WebGLUniformLocation | null = null;
  let uMoveSpeed: WebGLUniformLocation | null = null;
  let uDepthScale: WebGLUniformLocation | null = null;
  let uRingCount: WebGLUniformLocation | null = null;
  let uColorA: WebGLUniformLocation | null = null;
  let uColorB: WebGLUniformLocation | null = null;

  return {
    name: 'Texture Tunnel',
    resolution,

    async init(glContext, audioCtx, audioDestination, incomingParams) {
      gl = glContext;
      params =
        incomingParams && Object.keys(incomingParams).length > 0
          ? (incomingParams as Demo07Params)
          : generateRandomParams();

      program = createProgram(gl, quadVertexShaderSource, tunnelFragmentShaderSource);
      quadBuffer = createFullscreenQuad(gl);

      aPosition = gl.getAttribLocation(program, 'aPosition');
      uTime = gl.getUniformLocation(program, 'uTime');
      uAspect = gl.getUniformLocation(program, 'uAspect');
      uSpinSpeed = gl.getUniformLocation(program, 'uSpinSpeed');
      uMoveSpeed = gl.getUniformLocation(program, 'uMoveSpeed');
      uDepthScale = gl.getUniformLocation(program, 'uDepthScale');
      uRingCount = gl.getUniformLocation(program, 'uRingCount');
      uColorA = gl.getUniformLocation(program, 'uColorA');
      uColorB = gl.getUniformLocation(program, 'uColorB');

      audioHandle = startMusic(audioCtx, audioDestination, params);
    },

    render(time) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);

      gl.useProgram(program);
      bindFullscreenQuad(gl, quadBuffer, aPosition);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uAspect, aspect);
      gl.uniform1f(uSpinSpeed, params.spinSpeed);
      gl.uniform1f(uMoveSpeed, params.moveSpeed);
      gl.uniform1f(uDepthScale, params.depthScale);
      gl.uniform1f(uRingCount, params.ringCount);
      gl.uniform3f(uColorA, params.colorA[0] / 255, params.colorA[1] / 255, params.colorA[2] / 255);
      gl.uniform3f(uColorB, params.colorB[0] / 255, params.colorB[1] / 255, params.colorB[2] / 255);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },

    dispose() {
      audioHandle?.stop();
      gl.deleteProgram(program);
      gl.deleteBuffer(quadBuffer);
    },
  };
}
