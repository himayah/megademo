import type { DemoModule, AudioHandle } from '../../shared/types.js';
import { createProgram, createFullscreenQuad, bindFullscreenQuad } from '../common/gl-helpers.js';
import { quadVertexShaderSource, rotozoomFragmentShaderSource } from './shaders.js';
import { generateRandomParams, type Demo06Params } from './params.js';
import { startMusic } from './music.js';

export { generateRandomParams };

export default function createDemo(): DemoModule {
  const resolution = { width: 320, height: 200 };
  const aspect = resolution.width / resolution.height;

  let gl: WebGLRenderingContext;
  let program: WebGLProgram;
  let quadBuffer: WebGLBuffer;
  let audioHandle: AudioHandle | null = null;
  let params: Demo06Params;

  let aPosition = 0;
  let uTime: WebGLUniformLocation | null = null;
  let uAspect: WebGLUniformLocation | null = null;
  let uRotSpeed: WebGLUniformLocation | null = null;
  let uZoomSpeed: WebGLUniformLocation | null = null;
  let uBaseZoom: WebGLUniformLocation | null = null;
  let uTileCount: WebGLUniformLocation | null = null;
  let uColorA: WebGLUniformLocation | null = null;
  let uColorB: WebGLUniformLocation | null = null;

  return {
    name: 'Rotozoomer',
    resolution,

    async init(glContext, audioCtx, audioDestination, incomingParams) {
      gl = glContext;
      params =
        incomingParams && Object.keys(incomingParams).length > 0
          ? (incomingParams as Demo06Params)
          : generateRandomParams();

      program = createProgram(gl, quadVertexShaderSource, rotozoomFragmentShaderSource);
      quadBuffer = createFullscreenQuad(gl);

      aPosition = gl.getAttribLocation(program, 'aPosition');
      uTime = gl.getUniformLocation(program, 'uTime');
      uAspect = gl.getUniformLocation(program, 'uAspect');
      uRotSpeed = gl.getUniformLocation(program, 'uRotSpeed');
      uZoomSpeed = gl.getUniformLocation(program, 'uZoomSpeed');
      uBaseZoom = gl.getUniformLocation(program, 'uBaseZoom');
      uTileCount = gl.getUniformLocation(program, 'uTileCount');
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
      gl.uniform1f(uRotSpeed, params.rotSpeed);
      gl.uniform1f(uZoomSpeed, params.zoomSpeed);
      gl.uniform1f(uBaseZoom, params.baseZoom);
      gl.uniform1f(uTileCount, params.tileCount);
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
