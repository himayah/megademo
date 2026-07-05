import type { DemoModule, AudioHandle } from '../../shared/types.js';
import { createProgram, createFullscreenQuad, bindFullscreenQuad, createTextureFromCanvas } from '../common/gl-helpers.js';
import {
  fadeVertexShaderSource,
  fadeFragmentShaderSource,
  bobVertexShaderSource,
  bobFragmentShaderSource,
} from './shaders.js';
import { generateRandomParams, type Demo11Params } from './params.js';
import { startMusic } from './music.js';

export { generateRandomParams };

function buildBlobCanvas(): HTMLCanvasElement {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  gradient.addColorStop(0.5, 'rgba(255,255,255,0.5)');
  gradient.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

export default function createDemo(): DemoModule {
  const resolution = { width: 320, height: 200 };
  const aspect = resolution.width / resolution.height;

  let gl: WebGLRenderingContext;
  let fadeProgram: WebGLProgram;
  let bobProgram: WebGLProgram;
  let quadBuffer: WebGLBuffer;
  let blobTexture: WebGLTexture;
  let audioHandle: AudioHandle | null = null;
  let params: Demo11Params;
  let firstFrame = true;

  let fadeAPosition = 0;
  let uFadeAmount: WebGLUniformLocation | null = null;

  let bobAPosition = 0;
  let uCenter: WebGLUniformLocation | null = null;
  let uRadius: WebGLUniformLocation | null = null;
  let uAspect: WebGLUniformLocation | null = null;
  let uColor: WebGLUniformLocation | null = null;
  let uTex: WebGLUniformLocation | null = null;

  return {
    name: 'Shade Bobs',
    resolution,

    async init(glContext, audioCtx, audioDestination, incomingParams) {
      gl = glContext;
      params =
        incomingParams && Object.keys(incomingParams).length > 0
          ? (incomingParams as Demo11Params)
          : generateRandomParams();

      fadeProgram = createProgram(gl, fadeVertexShaderSource, fadeFragmentShaderSource);
      bobProgram = createProgram(gl, bobVertexShaderSource, bobFragmentShaderSource);
      quadBuffer = createFullscreenQuad(gl);
      blobTexture = createTextureFromCanvas(gl, buildBlobCanvas());
      firstFrame = true;

      fadeAPosition = gl.getAttribLocation(fadeProgram, 'aPosition');
      uFadeAmount = gl.getUniformLocation(fadeProgram, 'uFadeAmount');

      bobAPosition = gl.getAttribLocation(bobProgram, 'aPosition');
      uCenter = gl.getUniformLocation(bobProgram, 'uCenter');
      uRadius = gl.getUniformLocation(bobProgram, 'uRadius');
      uAspect = gl.getUniformLocation(bobProgram, 'uAspect');
      uColor = gl.getUniformLocation(bobProgram, 'uColor');
      uTex = gl.getUniformLocation(bobProgram, 'uTex');

      audioHandle = startMusic(audioCtx, audioDestination, params);
    },

    render(time) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.disable(gl.DEPTH_TEST);

      if (firstFrame) {
        gl.disable(gl.BLEND);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        firstFrame = false;
      }

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(fadeProgram);
      bindFullscreenQuad(gl, quadBuffer, fadeAPosition);
      gl.uniform1f(uFadeAmount, params.fadeAmount);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(bobProgram);
      bindFullscreenQuad(gl, quadBuffer, bobAPosition);
      gl.uniform1f(uAspect, aspect);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, blobTexture);
      gl.uniform1i(uTex, 0);

      for (let i = 0; i < params.bobCount; i++) {
        const x = Math.sin(time * params.freqX[i] + params.phaseX[i]) * params.ampX[i] * aspect;
        const y = Math.cos(time * params.freqY[i] + params.phaseY[i]) * params.ampY[i];
        const [r, g, b] = params.bobColors[i];
        gl.uniform2f(uCenter, x, y);
        gl.uniform1f(uRadius, 0.22);
        gl.uniform3f(uColor, r / 255, g / 255, b / 255);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      gl.disable(gl.BLEND);
    },

    dispose() {
      audioHandle?.stop();
      gl.deleteProgram(fadeProgram);
      gl.deleteProgram(bobProgram);
      gl.deleteBuffer(quadBuffer);
      gl.deleteTexture(blobTexture);
    },
  };
}
