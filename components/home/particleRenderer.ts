import { Renderer, Camera, Transform, Geometry, Program, Mesh } from 'ogl';
import { buildField, STAGES } from './heroParticles';

export interface ParticleRenderer {
  render(cameraZ: number): void;
  resize(width: number, height: number): void;
  dispose(): void;
}

const VERT = `#version 300 es
precision highp float;
in vec3 position;
in vec3 color;
in float stageIndex;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uCameraZ;
uniform float uStageZ[9];
uniform float uDpr;
out vec3 vColor;
out float vAlpha;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  // Perspective point size: nearer points larger (depth cue).
  float dist = -mv.z;
  gl_PointSize = clamp(140.0 / max(dist, 0.5), 1.0, 9.0) * uDpr;
  // Fade a stage in/out by how close the camera is to its z-plane.
  int si = int(stageIndex + 0.5);
  float sz = uStageZ[si];
  float d = abs(uCameraZ - sz); // distance from camera to this stage's z-plane
  float a = 1.0 - smoothstep(4.0, 12.0, d);
  vColor = color;
  vAlpha = a;
}`;

const FRAG = `#version 300 es
precision highp float;
in vec3 vColor;
in float vAlpha;
out vec4 fragColor;
void main() {
  // Round, soft points.
  vec2 uv = gl_PointCoord * 2.0 - 1.0;
  float r = dot(uv, uv);
  if (r > 1.0) discard;
  float soft = 1.0 - smoothstep(0.2, 1.0, r);
  float a = vAlpha * soft;
  if (a < 0.01) discard;
  fragColor = vec4(vColor * a, a); // premultiplied for additive blend
}`;

export function createParticleRenderer(
  canvas: HTMLCanvasElement,
  dpr: number,
): ParticleRenderer | null {
  let renderer: Renderer;
  try {
    renderer = new Renderer({
      canvas,
      dpr,
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }
  const gl = renderer.gl;
  gl.clearColor(0.0627, 0.098, 0.1804, 1); // ink navy background
  // Additive glow.
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);

  const camera = new Camera(gl, { fov: 45, near: 0.1, far: 300 });
  const scene = new Transform();

  const field = buildField();
  const geometry = new Geometry(gl, {
    position: { size: 3, data: field.positions },
    color: { size: 3, data: field.colors },
    stageIndex: { size: 1, data: field.stageIndex },
  });

  // ogl requires array uniforms to be a plain Array (Array.isArray) — a
  // Float32Array fails its per-element uniform lookup and silently never
  // uploads, leaving every uStageZ[i] at 0.
  const stageZ = STAGES.map((s) => s.z);
  const program = new Program(gl, {
    vertex: VERT,
    fragment: FRAG,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uCameraZ: { value: 0 },
      uStageZ: { value: stageZ },
      uDpr: { value: dpr },
    },
  });

  const points = new Mesh(gl, { geometry, program, mode: gl.POINTS });
  points.setParent(scene);

  return {
    resize(width, height) {
      renderer.setSize(width / dpr, height / dpr);
      camera.perspective({ aspect: width / height });
    },
    render(cameraZ) {
      camera.position.set(0, 0, cameraZ);
      program.uniforms.uCameraZ.value = cameraZ;
      renderer.render({ scene, camera });
    },
    dispose() {
      const ext = gl.getExtension('WEBGL_lose_context');
      ext?.loseContext();
    },
  };
}
