import type { DemoModule, AudioHandle } from '../../shared/types.js';
import { createProgram, createFullscreenQuad, bindFullscreenQuad, createTextureFromCanvas } from '../common/gl-helpers.js';
import { ballVertexShaderSource, ballFragmentShaderSource } from './shaders.js';
import { generateRandomParams, type Demo10Params, type BallState } from './params.js';
import { startMusic } from './music.js';

export { generateRandomParams };

function buildBoingBallCanvas(colorA: [number, number, number], colorB: [number, number, number]): HTMLCanvasElement {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const R = size / 2;
  const lonBands = 8;
  const latBands = 4;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x + 0.5 - R) / R;
      const dy = (y + 0.5 - R) / R;
      const d2 = dx * dx + dy * dy;
      const idx = (y * size + x) * 4;
      if (d2 > 1) {
        img.data[idx + 3] = 0;
        continue;
      }
      const z = Math.sqrt(Math.max(0, 1 - d2));
      const lon = Math.atan2(dy, dx);
      const lat = Math.acos(Math.min(1, Math.max(-1, z)));
      const lonIdx = Math.floor(((lon + Math.PI) / (2 * Math.PI)) * lonBands);
      const latIdx = Math.floor((lat / (Math.PI / 2)) * latBands);
      const checker = (lonIdx + latIdx) % 2;
      const shade = 0.55 + 0.45 * z;
      const base = checker === 0 ? colorA : colorB;
      img.data[idx + 0] = Math.min(255, base[0] * shade);
      img.data[idx + 1] = Math.min(255, base[1] * shade);
      img.data[idx + 2] = Math.min(255, base[2] * shade);
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

type Ball = BallState;

export default function createDemo(): DemoModule {
  const resolution = { width: 320, height: 200 };
  const aspect = resolution.width / resolution.height;

  let gl: WebGLRenderingContext;
  let program: WebGLProgram;
  let quadBuffer: WebGLBuffer;
  let ballTexture: WebGLTexture;
  let audioHandle: AudioHandle | null = null;
  let params: Demo10Params;
  let balls: Ball[] = [];
  let lastTime = 0;

  let aPosition = 0;
  let uCenter: WebGLUniformLocation | null = null;
  let uRadius: WebGLUniformLocation | null = null;
  let uAspect: WebGLUniformLocation | null = null;
  let uSpin: WebGLUniformLocation | null = null;
  let uTex: WebGLUniformLocation | null = null;

  return {
    name: 'Bouncing Boing Balls',
    resolution,

    async init(glContext, audioCtx, audioDestination, incomingParams) {
      gl = glContext;
      params =
        incomingParams && Object.keys(incomingParams).length > 0
          ? (incomingParams as Demo10Params)
          : generateRandomParams();

      program = createProgram(gl, ballVertexShaderSource, ballFragmentShaderSource);
      quadBuffer = createFullscreenQuad(gl);
      ballTexture = createTextureFromCanvas(gl, buildBoingBallCanvas(params.colorA, params.colorB));

      balls = params.initialBalls.map((b) => ({
        ...b,
        x: b.x * aspect,
      }));
      lastTime = 0;

      aPosition = gl.getAttribLocation(program, 'aPosition');
      uCenter = gl.getUniformLocation(program, 'uCenter');
      uRadius = gl.getUniformLocation(program, 'uRadius');
      uAspect = gl.getUniformLocation(program, 'uAspect');
      uSpin = gl.getUniformLocation(program, 'uSpin');
      uTex = gl.getUniformLocation(program, 'uTex');

      audioHandle = startMusic(audioCtx, audioDestination, params);
    },

    render(time) {
      const dt = Math.min(0.05, time - lastTime);
      lastTime = time;

      for (const ball of balls) {
        ball.vy -= params.gravity * dt;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;

        if (ball.x - ball.radius < -aspect) {
          ball.x = -aspect + ball.radius;
          ball.vx = -ball.vx * params.restitution;
        } else if (ball.x + ball.radius > aspect) {
          ball.x = aspect - ball.radius;
          ball.vx = -ball.vx * params.restitution;
        }

        if (ball.y - ball.radius < -1) {
          ball.y = -1 + ball.radius;
          ball.vy = -ball.vy * params.restitution;
        } else if (ball.y + ball.radius > 1) {
          ball.y = 1 - ball.radius;
          ball.vy = -ball.vy * params.restitution;
        }

        ball.spin += ball.vx * 2.5 * dt;
      }

      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0.02, 0.02, 0.06, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(program);
      bindFullscreenQuad(gl, quadBuffer, aPosition);
      gl.uniform1f(uAspect, aspect);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, ballTexture);
      gl.uniform1i(uTex, 0);

      for (const ball of balls) {
        gl.uniform2f(uCenter, ball.x, ball.y);
        gl.uniform1f(uRadius, ball.radius);
        gl.uniform1f(uSpin, ball.spin);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      gl.disable(gl.BLEND);
    },

    dispose() {
      audioHandle?.stop();
      gl.deleteProgram(program);
      gl.deleteBuffer(quadBuffer);
      gl.deleteTexture(ballTexture);
    },
  };
}
