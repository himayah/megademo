import type { DemoModule, AudioHandle } from '../../shared/types.js';
import { createProgram } from '../common/gl-helpers.js';
import { particleVertexShaderSource, particleFragmentShaderSource } from './shaders.js';
import { generateRandomParams, type Demo14Params } from './params.js';
import { startMusic } from './music.js';

export { generateRandomParams };

const FLOATS_PER_PARTICLE = 4; // vx, vy kept CPU-side alongside x, y

export default function createDemo(): DemoModule {
  const resolution = { width: 320, height: 200 };
  const aspect = resolution.width / resolution.height;

  let gl: WebGLRenderingContext;
  let program: WebGLProgram;
  let particleBuffer: WebGLBuffer;
  let audioHandle: AudioHandle | null = null;
  let params: Demo14Params;

  let cpuState: Float32Array; // per particle: x, y, vx, vy
  let life: Float32Array;
  let maxLife: Float32Array;
  let color: Float32Array; // per particle: r, g, b
  let gpuData: Float32Array; // per particle: x, y, life, r, g, b
  let nextSlot = 0;
  let burstTimer = 0;
  let lastTime = 0;

  let aPosition = 0;
  let aLife = 0;
  let aColor = 0;
  let uAspect: WebGLUniformLocation | null = null;

  function spawnBurst(): void {
    const launchX = (Math.random() * 2 - 1) * aspect * 0.6;
    const launchY = -0.2 + Math.random() * 0.6;
    for (let i = 0; i < params.particlesPerBurst; i++) {
      const slot = nextSlot;
      nextSlot = (nextSlot + 1) % params.maxParticles;

      const angle = Math.random() * Math.PI * 2;
      const speed = params.speedMin + Math.random() * (params.speedMax - params.speedMin);
      cpuState[slot * FLOATS_PER_PARTICLE + 0] = launchX;
      cpuState[slot * FLOATS_PER_PARTICLE + 1] = launchY;
      cpuState[slot * FLOATS_PER_PARTICLE + 2] = Math.cos(angle) * speed;
      cpuState[slot * FLOATS_PER_PARTICLE + 3] = Math.sin(angle) * speed;
      life[slot] = 1.0;
      maxLife[slot] = params.lifeMin + Math.random() * (params.lifeMax - params.lifeMin);

      const [r, g, b] = params.palette[Math.floor(Math.random() * params.palette.length)];
      color[slot * 3 + 0] = r / 255;
      color[slot * 3 + 1] = g / 255;
      color[slot * 3 + 2] = b / 255;
    }
  }

  return {
    name: 'Particle Fireworks',
    resolution,

    async init(glContext, audioCtx, audioDestination, incomingParams) {
      gl = glContext;
      params =
        incomingParams && Object.keys(incomingParams).length > 0
          ? (incomingParams as Demo14Params)
          : generateRandomParams();

      program = createProgram(gl, particleVertexShaderSource, particleFragmentShaderSource);

      cpuState = new Float32Array(params.maxParticles * FLOATS_PER_PARTICLE);
      life = new Float32Array(params.maxParticles);
      maxLife = new Float32Array(params.maxParticles);
      color = new Float32Array(params.maxParticles * 3);
      gpuData = new Float32Array(params.maxParticles * 6);
      nextSlot = 0;
      burstTimer = 0;
      lastTime = 0;

      particleBuffer = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, particleBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, gpuData, gl.DYNAMIC_DRAW);

      aPosition = gl.getAttribLocation(program, 'aPosition');
      aLife = gl.getAttribLocation(program, 'aLife');
      aColor = gl.getAttribLocation(program, 'aColor');
      uAspect = gl.getUniformLocation(program, 'uAspect');

      audioHandle = startMusic(audioCtx, audioDestination, params);
    },

    render(time) {
      const dt = Math.min(0.05, time - lastTime);
      lastTime = time;

      burstTimer -= dt;
      if (burstTimer <= 0) {
        spawnBurst();
        burstTimer = params.burstInterval;
      }

      for (let i = 0; i < params.maxParticles; i++) {
        if (life[i] <= 0) {
          gpuData[i * 6 + 2] = 0;
          continue;
        }
        const base = i * FLOATS_PER_PARTICLE;
        cpuState[base + 3] -= params.gravity * dt;
        cpuState[base + 2] *= params.drag;
        cpuState[base + 3] *= params.drag;
        cpuState[base + 0] += cpuState[base + 2] * dt;
        cpuState[base + 1] += cpuState[base + 3] * dt;
        life[i] = Math.max(0, life[i] - dt / maxLife[i]);

        gpuData[i * 6 + 0] = cpuState[base + 0];
        gpuData[i * 6 + 1] = cpuState[base + 1];
        gpuData[i * 6 + 2] = life[i];
        gpuData[i * 6 + 3] = color[i * 3 + 0];
        gpuData[i * 6 + 4] = color[i * 3 + 1];
        gpuData[i * 6 + 5] = color[i * 3 + 2];
      }

      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.clearColor(0.0, 0.0, 0.02, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, particleBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, gpuData);

      const stride = 6 * 4;
      gl.enableVertexAttribArray(aPosition);
      gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(aLife);
      gl.vertexAttribPointer(aLife, 1, gl.FLOAT, false, stride, 2 * 4);
      gl.enableVertexAttribArray(aColor);
      gl.vertexAttribPointer(aColor, 3, gl.FLOAT, false, stride, 3 * 4);

      gl.uniform1f(uAspect, aspect);
      gl.drawArrays(gl.POINTS, 0, params.maxParticles);

      gl.disable(gl.BLEND);
    },

    dispose() {
      audioHandle?.stop();
      gl.deleteProgram(program);
      gl.deleteBuffer(particleBuffer);
    },
  };
}
