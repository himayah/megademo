import type { DemoModule, AudioHandle } from '../../shared/types.js';
import { createProgram, createFullscreenQuad, bindFullscreenQuad } from '../common/gl-helpers.js';
import { quadVertexShaderSource, floorFragmentShaderSource } from './shaders.js';
import { generateRandomParams, type Demo12Params } from './params.js';
import { startMusic } from './music.js';

export { generateRandomParams };

export default function createDemo(): DemoModule {
  const resolution = { width: 320, height: 200 };
  const aspect = resolution.width / resolution.height;

  let gl: WebGLRenderingContext;
  let program: WebGLProgram;
  let quadBuffer: WebGLBuffer;
  let audioHandle: AudioHandle | null = null;
  let params: Demo12Params;

  let aPosition = 0;
  let uAspect: WebGLUniformLocation | null = null;
  let uTime: WebGLUniformLocation | null = null;
  let uSpeed: WebGLUniformLocation | null = null;
  let uStrafeSpeed: WebGLUniformLocation | null = null;
  let uStrafeAmount: WebGLUniformLocation | null = null;
  let uCellScale: WebGLUniformLocation | null = null;
  let uHorizonY: WebGLUniformLocation | null = null;
  let uFloorColorA: WebGLUniformLocation | null = null;
  let uFloorColorB: WebGLUniformLocation | null = null;
  let uSkyColorTop: WebGLUniformLocation | null = null;
  let uSkyColorBottom: WebGLUniformLocation | null = null;

  return {
    name: 'Perspective Floor Flyby',
    resolution,

    async init(glContext, audioCtx, audioDestination, incomingParams) {
      gl = glContext;
      params =
        incomingParams && Object.keys(incomingParams).length > 0
          ? (incomingParams as Demo12Params)
          : generateRandomParams();

      program = createProgram(gl, quadVertexShaderSource, floorFragmentShaderSource);
      quadBuffer = createFullscreenQuad(gl);

      aPosition = gl.getAttribLocation(program, 'aPosition');
      uAspect = gl.getUniformLocation(program, 'uAspect');
      uTime = gl.getUniformLocation(program, 'uTime');
      uSpeed = gl.getUniformLocation(program, 'uSpeed');
      uStrafeSpeed = gl.getUniformLocation(program, 'uStrafeSpeed');
      uStrafeAmount = gl.getUniformLocation(program, 'uStrafeAmount');
      uCellScale = gl.getUniformLocation(program, 'uCellScale');
      uHorizonY = gl.getUniformLocation(program, 'uHorizonY');
      uFloorColorA = gl.getUniformLocation(program, 'uFloorColorA');
      uFloorColorB = gl.getUniformLocation(program, 'uFloorColorB');
      uSkyColorTop = gl.getUniformLocation(program, 'uSkyColorTop');
      uSkyColorBottom = gl.getUniformLocation(program, 'uSkyColorBottom');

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
      gl.uniform1f(uSpeed, params.speed);
      gl.uniform1f(uStrafeSpeed, params.strafeSpeed);
      gl.uniform1f(uStrafeAmount, params.strafeAmount);
      gl.uniform1f(uCellScale, params.cellScale);
      gl.uniform1f(uHorizonY, params.horizonY);
      gl.uniform3f(uFloorColorA, params.floorColorA[0] / 255, params.floorColorA[1] / 255, params.floorColorA[2] / 255);
      gl.uniform3f(uFloorColorB, params.floorColorB[0] / 255, params.floorColorB[1] / 255, params.floorColorB[2] / 255);
      gl.uniform3f(uSkyColorTop, params.skyColorTop[0] / 255, params.skyColorTop[1] / 255, params.skyColorTop[2] / 255);
      gl.uniform3f(uSkyColorBottom, params.skyColorBottom[0] / 255, params.skyColorBottom[1] / 255, params.skyColorBottom[2] / 255);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },

    dispose() {
      audioHandle?.stop();
      gl.deleteProgram(program);
      gl.deleteBuffer(quadBuffer);
    },
  };
}
