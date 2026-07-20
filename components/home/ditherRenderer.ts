// Minimal WebGL2 mount for paper-design's image-dithering fragment shader
// (https://shaders.paper.design). Their ShaderMount only accepts static
// HTMLImageElements, so we drive the same GLSL ourselves with a per-frame
// canvas texture (the composited zoom scene).
import { imageDitheringFragmentShader, DitheringTypes } from '@paper-design/shaders';

const VERTEX_SRC = `#version 300 es
layout(location = 0) in vec4 a_position;
void main() { gl_Position = a_position; }`;

// Palette remap appended to the shader: pure black lands on ink navy and pure
// white on paper, hues in between survive - the poster look from the spec.
// Guarded string patch against the pinned package version (0.0.77); if the
// anchor ever disappears we fall back to the unpatched shader.
const ANCHOR = 'fragColor = vec4(color, opacity);';
const REMAP =
  'color = mix(vec3(0.0627, 0.0980, 0.1804), vec3(0.9922, 0.9922, 0.9882), color);\n  ';
const FRAGMENT_SRC = imageDitheringFragmentShader.includes(ANCHOR)
  ? imageDitheringFragmentShader.replace(ANCHOR, REMAP + ANCHOR)
  : imageDitheringFragmentShader;

export interface DitherRenderer {
  /** Upload a frame (video element) and draw it through the dither pass.
   * `aspect` is the source's width/height - the shader cover-fits it. */
  upload(source: TexImageSource, aspect: number): void;
  /** Redraw the last uploaded texture (no re-upload). */
  draw(): void;
  /** Resize the drawing buffer (device pixels). */
  resize(width: number, height: number): void;
  dispose(): void;
}

export function createDitherRenderer(
  canvas: HTMLCanvasElement,
  pixelRatio: number,
): DitherRenderer | null {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: true,
  });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('hero dither shader:', gl.getShaderInfoLog(shader));
      return null;
    }
    return shader;
  };

  const vs = compile(gl.VERTEX_SHADER, VERTEX_SRC);
  const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SRC);
  if (!vs || !fs) return null;

  const program = gl.createProgram()!;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('hero dither link:', gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const u = (name: string) => gl.getUniformLocation(program, name);

  // Texture aspect always matches the canvas aspect (the compositor canvas is
  // sized with the stage), so cover-fit at scale 1 maps texels 1:1.
  gl.uniform1f(u('u_originX'), 0.5);
  gl.uniform1f(u('u_originY'), 0.5);
  gl.uniform1f(u('u_worldWidth'), 0);
  gl.uniform1f(u('u_worldHeight'), 0);
  gl.uniform1f(u('u_fit'), 2);
  gl.uniform1f(u('u_scale'), 1);
  gl.uniform1f(u('u_rotation'), 0);
  gl.uniform1f(u('u_offsetX'), 0);
  gl.uniform1f(u('u_offsetY'), 0);
  gl.uniform1f(u('u_pixelRatio'), pixelRatio);
  gl.uniform1f(u('u_type'), DitheringTypes['8x8']);
  gl.uniform1f(u('u_pxSize'), 3);
  gl.uniform1f(u('u_colorSteps'), 6);
  gl.uniform1i(u('u_originalColors'), 1);
  gl.uniform1i(u('u_inverted'), 0);

  const uResolution = u('u_resolution');
  const uAspect = u('u_imageAspectRatio');
  let lastAspect = 0;

  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.uniform1i(u('u_image'), 0);

  return {
    resize(width, height) {
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.uniform2f(uResolution, width, height);
    },
    upload(source, aspect) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      if (aspect !== lastAspect) {
        lastAspect = aspect;
        gl.uniform1f(uAspect, aspect);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    draw() {
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(quad);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}
