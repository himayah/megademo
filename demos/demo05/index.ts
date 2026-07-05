import type { DemoModule, AudioHandle } from '../../shared/types.js';
import { createProgram } from '../common/gl-helpers.js';
import { multiply, rotateX, rotateY, translate, perspective, type Mat4 } from '../common/mat4.js';
import {
  solidVertexShaderSource,
  solidFragmentShaderSource,
  wireVertexShaderSource,
  wireFragmentShaderSource,
} from './shaders.js';
import { generateRandomParams, type Demo05Params, type ShapeKind } from './params.js';
import { startMusic } from './music.js';

export { generateRandomParams };

type Vec3 = [number, number, number];

interface ShapeDef {
  vertices: Vec3[];
  faces: [number, number, number][];
  edges: [number, number][];
}

const SHAPES: Record<ShapeKind, ShapeDef> = {
  cube: {
    vertices: [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
    ],
    faces: [
      [0, 1, 2], [0, 2, 3],
      [4, 6, 5], [4, 7, 6],
      [0, 4, 5], [0, 5, 1],
      [3, 2, 6], [3, 6, 7],
      [1, 5, 6], [1, 6, 2],
      [0, 3, 7], [0, 7, 4],
    ],
    edges: [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ],
  },
  octahedron: {
    vertices: [
      [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
    ],
    faces: [
      [0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4],
      [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5],
    ],
    edges: [
      [0, 2], [2, 1], [1, 3], [3, 0],
      [0, 4], [2, 4], [1, 4], [3, 4],
      [0, 5], [2, 5], [1, 5], [3, 5],
    ],
  },
  pyramid: {
    vertices: [
      [-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], [0, 1, 0],
    ],
    faces: [
      [0, 1, 2], [0, 2, 3],
      [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4],
    ],
    edges: [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [0, 4], [1, 4], [2, 4], [3, 4],
    ],
  },
};

function subtract(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function normalizeVec(v: Vec3): Vec3 {
  const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function buildFlatShadedBuffer(shape: ShapeDef): Float32Array {
  const data: number[] = [];
  for (const [ia, ib, ic] of shape.faces) {
    const a = shape.vertices[ia];
    const b = shape.vertices[ib];
    const c = shape.vertices[ic];
    const normal = normalizeVec(cross(subtract(b, a), subtract(c, a)));
    for (const p of [a, b, c]) {
      data.push(p[0], p[1], p[2], normal[0], normal[1], normal[2]);
    }
  }
  return new Float32Array(data);
}

function buildEdgeBuffer(shape: ShapeDef): Float32Array {
  const data: number[] = [];
  for (const [ia, ib] of shape.edges) {
    const a = shape.vertices[ia];
    const b = shape.vertices[ib];
    data.push(a[0], a[1], a[2], b[0], b[1], b[2]);
  }
  return new Float32Array(data);
}

function extractMat3(m: Mat4): Float32Array {
  return new Float32Array([
    m[0], m[1], m[2],
    m[4], m[5], m[6],
    m[8], m[9], m[10],
  ]);
}

export default function createDemo(): DemoModule {
  const resolution = { width: 384, height: 240 };
  const aspect = resolution.width / resolution.height;

  let gl: WebGLRenderingContext;
  let solidProgram: WebGLProgram;
  let wireProgram: WebGLProgram;
  let solidBuffer: WebGLBuffer;
  let edgeBuffer: WebGLBuffer;
  let audioHandle: AudioHandle | null = null;
  let params: Demo05Params;
  let triangleVertexCount = 0;
  let edgeVertexCount = 0;

  let solidAPosition = 0;
  let solidANormal = 0;
  let solidUMVP: WebGLUniformLocation | null = null;
  let solidUNormalMatrix: WebGLUniformLocation | null = null;
  let solidULightDir: WebGLUniformLocation | null = null;
  let solidUBaseColor: WebGLUniformLocation | null = null;
  let solidUBandCount: WebGLUniformLocation | null = null;

  let wireAPosition = 0;
  let wireUMVP: WebGLUniformLocation | null = null;
  let wireUWireColor: WebGLUniformLocation | null = null;

  const projection = perspective((60 * Math.PI) / 180, aspect, 0.1, 100);

  return {
    name: '3D Wireframe + Shade Bands',
    resolution,

    async init(glContext, audioCtx, audioDestination, incomingParams) {
      gl = glContext;
      params =
        incomingParams && Object.keys(incomingParams).length > 0
          ? (incomingParams as Demo05Params)
          : generateRandomParams();

      const shapeDef = SHAPES[params.shape];
      const solidData = buildFlatShadedBuffer(shapeDef);
      const edgeData = buildEdgeBuffer(shapeDef);
      triangleVertexCount = solidData.length / 6;
      edgeVertexCount = edgeData.length / 3;

      solidProgram = createProgram(gl, solidVertexShaderSource, solidFragmentShaderSource);
      wireProgram = createProgram(gl, wireVertexShaderSource, wireFragmentShaderSource);

      solidBuffer = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, solidBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, solidData, gl.STATIC_DRAW);

      edgeBuffer = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, edgeBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, edgeData, gl.STATIC_DRAW);

      solidAPosition = gl.getAttribLocation(solidProgram, 'aPosition');
      solidANormal = gl.getAttribLocation(solidProgram, 'aNormal');
      solidUMVP = gl.getUniformLocation(solidProgram, 'uMVP');
      solidUNormalMatrix = gl.getUniformLocation(solidProgram, 'uNormalMatrix');
      solidULightDir = gl.getUniformLocation(solidProgram, 'uLightDir');
      solidUBaseColor = gl.getUniformLocation(solidProgram, 'uBaseColor');
      solidUBandCount = gl.getUniformLocation(solidProgram, 'uBandCount');

      wireAPosition = gl.getAttribLocation(wireProgram, 'aPosition');
      wireUMVP = gl.getUniformLocation(wireProgram, 'uMVP');
      wireUWireColor = gl.getUniformLocation(wireProgram, 'uWireColor');

      audioHandle = startMusic(audioCtx, audioDestination, params);
    },

    render(time) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.enable(gl.DEPTH_TEST);
      gl.clearColor(0.02, 0.02, 0.05, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const rotation = multiply(rotateY(time * params.rotSpeedY), rotateX(time * params.rotSpeedX));
      const model = multiply(translate(0, 0, -4.5), rotation);
      const mvp = multiply(projection, model);
      const normalMatrix = extractMat3(rotation);

      gl.useProgram(solidProgram);
      gl.bindBuffer(gl.ARRAY_BUFFER, solidBuffer);
      gl.enableVertexAttribArray(solidAPosition);
      gl.vertexAttribPointer(solidAPosition, 3, gl.FLOAT, false, 6 * 4, 0);
      gl.enableVertexAttribArray(solidANormal);
      gl.vertexAttribPointer(solidANormal, 3, gl.FLOAT, false, 6 * 4, 3 * 4);
      gl.uniformMatrix4fv(solidUMVP, false, mvp);
      gl.uniformMatrix3fv(solidUNormalMatrix, false, normalMatrix);
      gl.uniform3f(solidULightDir, params.lightDir[0], params.lightDir[1], params.lightDir[2]);
      gl.uniform3f(solidUBaseColor, params.baseColor[0], params.baseColor[1], params.baseColor[2]);
      gl.uniform1f(solidUBandCount, params.bandCount);
      gl.drawArrays(gl.TRIANGLES, 0, triangleVertexCount);

      gl.useProgram(wireProgram);
      gl.bindBuffer(gl.ARRAY_BUFFER, edgeBuffer);
      gl.enableVertexAttribArray(wireAPosition);
      gl.vertexAttribPointer(wireAPosition, 3, gl.FLOAT, false, 0, 0);
      gl.uniformMatrix4fv(wireUMVP, false, mvp);
      gl.uniform3f(wireUWireColor, params.wireColor[0], params.wireColor[1], params.wireColor[2]);
      gl.drawArrays(gl.LINES, 0, edgeVertexCount);
    },

    dispose() {
      audioHandle?.stop();
      gl.deleteProgram(solidProgram);
      gl.deleteProgram(wireProgram);
      gl.deleteBuffer(solidBuffer);
      gl.deleteBuffer(edgeBuffer);
      gl.disable(gl.DEPTH_TEST);
    },
  };
}
