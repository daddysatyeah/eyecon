import { colorMatrices, cover, effectId, waterlinePosition, type Frame, type Renderer, type VisionSource } from './model';
import { phase3Fragment } from './phase3-model';

const vertex = `#version 300 es
out vec2 screenUV;
void main() {
  vec2 position = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  screenUV = vec2(position.x, 1.0 - position.y);
  gl_Position = vec4(position * 2.0 - 1.0, 0.0, 1.0);
}`;

const previewFragment = `#version 300 es
precision highp float;
in vec2 screenUV;
out vec4 outputColor;
uniform sampler2D photo;
uniform vec4 crop;
void main() {
  outputColor = vec4(texture(photo, crop.xy + clamp(screenUV, 0.0, 1.0) * crop.zw).rgb, 1.0);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 screenUV;
out vec4 outputColor;
uniform sampler2D photo;
uniform vec4 crop;
uniform vec2 viewportSize;
uniform int effect;
uniform int comparison;
uniform float position;
uniform float angle;
uniform float waterline;
uniform bool reveal;

vec3 linearRGB(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c));
}

vec3 displayRGB(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}

vec3 samplePhoto(vec2 uv) {
  return texture(photo, crop.xy + clamp(uv, 0.0, 1.0) * crop.zw).rgb;
}

float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

vec3 blur(vec2 uv, vec2 offsets, bool highlights) {
  vec3 total = vec3(0);
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.78539816339;
    vec3 value = linearRGB(samplePhoto(uv + vec2(cos(a), sin(a)) * offsets));
    total += highlights ? value * smoothstep(0.13, 0.64, luma(value)) : value;
  }
  return total * 0.125;
}

${phase3Fragment}

vec3 renderEffect(vec2 uv, vec3 original) {
  vec3 c = linearRGB(original);
  if (effect == 1 || effect == 2) {
    mat3 protan = transpose(mat3(${colorMatrices.protan.join(',')}));
    mat3 tritan = transpose(mat3(${colorMatrices.tritan.join(',')}));
    return displayRGB((effect == 1 ? protan : tritan) * c);
  }

  // Vertical angular scale is kept consistent as the browser resolution changes.
  vec2 pixel = min(viewportSize.x, viewportSize.y) / viewportSize;
  if (effect == 3) {
    vec2 axis = vec2(cos(angle), sin(angle)) * pixel * 0.0030;
    vec3 sum = c * 0.22;
    for (int i = 1; i <= 6; i++) {
      float n = float(i);
      float weight = 0.065;
      sum += weight * (linearRGB(samplePhoto(uv + n * axis)) + linearRGB(samplePhoto(uv - n * axis)));
    }
    return displayRGB(sum);
  }
  if (effect == 4) {
    vec3 local = blur(uv, pixel * 0.005, false);
    vec3 veil = blur(uv, pixel * 0.034, true) * 0.23 + blur(uv, pixel * 0.075, true) * 0.16;
    return displayRGB(c * 0.55 + local * 0.20 + veil + vec3(0.043));
  }
  if (effect == 5) {
    float y = luma(c);
    float opponent = clamp(c.b - (c.r * 0.37 + c.g * 0.63), -0.55, 0.55);
    return displayRGB(vec3(y) + vec3(-0.45, -0.18, 1.05) * opponent * 0.92);
  }
  if (effect == 6) {
    vec3 fine = blur(uv, pixel * 0.006, false);
    vec3 broad = blur(uv, pixel * 0.024, false);
    float gray = max(0.0, luma(fine) + (luma(fine) - luma(broad)) * 0.28);
    gray = pow(gray, 0.72) * 0.75;
    return displayRGB(vec3(gray) + (fine - vec3(luma(fine))) * 0.14);
  }
  if (effect == 7) {
    float aquatic = smoothstep(waterline - 0.018, waterline + 0.018, uv.y);
    float shade = parameter < 0.5 ? 1.0 - 0.19 * (1.0 - smoothstep(0.0, 0.022, abs(uv.y - waterline)))
      : parameter < 1.5 ? 1.0 - 0.68 * aquatic : 0.32 + 0.68 * aquatic;
    return original * shade;
  }
  if (effect == 18) {
    vec2 aperture = parameter < 0.5 ? vec2(0.010) : vec2(0.0025, 0.016);
    return displayRGB(c * 0.2 + blur(uv, pixel * aperture, false) * 0.8);
  }
  if (effect >= 8) return phase3Effect(uv, original, c, pixel);
  return original;
}

void main() {
  vec2 uv = screenUV;
  bool originalHalf = comparison == 1 && uv.x < position;
  if (comparison == 2) {
    originalHalf = uv.x < 0.5;
    uv.x = fract(uv.x * 2.0);
  }
  vec3 original = samplePhoto(uv);
  outputColor = vec4(effect == 0 || reveal || originalHalf ? original : renderEffect(uv, original), 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message ?? 'Shader compilation failed');
  }
  return shader;
}

export function createGL(canvas: HTMLCanvasElement, preserveDrawingBuffer = false, options?: { redefineTexture?: boolean; previewOnly?: boolean; specialize?: boolean }): Renderer | null {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer });
  if (!gl) return null;

  function programFor(context: WebGL2RenderingContext, shader: string) {
    const vs = compile(context, context.VERTEX_SHADER, vertex);
    let fs: WebGLShader | undefined;
    try {
      fs = compile(context, context.FRAGMENT_SHADER, shader);
      const program = context.createProgram()!;
      context.attachShader(program, vs);
      context.attachShader(program, fs);
      context.linkProgram(program);
      if (!context.getProgramParameter(program, context.LINK_STATUS)) {
        const message = context.getProgramInfoLog(program);
        context.deleteProgram(program);
        throw new Error(message ?? 'Shader linking failed');
      }
      context.useProgram(program);
      const uniform = (name: string) => context.getUniformLocation(program, name);
      context.uniform1i(uniform('photo'), 0);
      context.uniform1i(uniform('depthMap'), 1);
      return { program, uniforms: {
        crop: uniform('crop'), viewportSize: uniform('viewportSize'), effect: uniform('effect'),
        comparison: uniform('comparison'), position: uniform('position'), angle: uniform('angle'), reveal: uniform('reveal'), waterline: uniform('waterline'),
        parameter: uniform('parameter'), depthInverseMaximum: uniform('depthInverseMaximum'), hasDepth: uniform('hasDepth'),
      } };
    } finally {
      context.deleteShader(vs);
      if (fs) context.deleteShader(fs);
    }
  }

  let activeEffect = 0;
  let activeProgram = programFor(gl, options?.previewOnly || options?.specialize ? previewFragment : fragment);
  const programs = new Map([[activeEffect, activeProgram]]);
  const availableRAM = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const textureBudget = (availableRAM && availableRAM <= 4 ? 32 : 64) * 1024 * 1024;
  const textures = new Map<string, { handle: WebGLTexture; bytes: number }>();
  let bytesUsed = 0;
  const depth = gl.createTexture();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, depth);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  gl.activeTexture(gl.TEXTURE0);
  let image: VisionSource | undefined;
  let videoTexture: WebGLTexture | null = null;
  let videoWidth = 0;
  let videoHeight = 0;
  let checkedVideoUpdate = false;
  let depthUrl = '';
  let depthEnabled = false;

  const findTexture = (source: HTMLImageElement) => {
    const url = source.currentSrc;
    const entry = textures.get(url);
    if (!entry) return false;
    textures.delete(url);
    textures.set(url, entry);
    gl.bindTexture(gl.TEXTURE_2D, entry.handle);
    image = source;
    return true;
  };

  return {
    useCachedImage: findTexture,
    useImage(source, bitmap) {
      if (findTexture(source)) return;
      // The filename contains the physical width when naturalWidth has been density-corrected by srcset.
      const sourceWidth = Number(/-(\d+)\.webp$/.exec(source.currentSrc)?.[1] ?? 0);
      const width = bitmap?.width ?? Math.max(source.naturalWidth, sourceWidth);
      const height = bitmap?.height ?? Math.round(width * source.naturalHeight / source.naturalWidth);
      const bytes = Math.ceil(width * height * 16 / 3); // RGBA8 including the mip chain.
      for (const [url, entry] of textures) {
        if (bytesUsed + bytes <= textureBudget && textures.size < 8) break;
        gl.deleteTexture(entry.handle);
        textures.delete(url);
        bytesUsed -= entry.bytes;
      }
      const handle = gl.createTexture();
      if (!handle) throw new Error('Source texture could not be allocated');
      try {
        gl.bindTexture(gl.TEXTURE_2D, handle);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap ?? source);
        gl.generateMipmap(gl.TEXTURE_2D);
        if (gl.getError() !== gl.NO_ERROR) throw new Error('Source texture could not be uploaded');
      } catch (error) {
        gl.deleteTexture(handle);
        throw error;
      }
      textures.set(source.currentSrc, { handle, bytes });
      bytesUsed += bytes;
      image = source;
    },
    useVideo(video) {
      if (!video.videoWidth || !video.videoHeight || video.readyState < 2) return;
      if (!videoTexture) {
        videoTexture = gl.createTexture();
        if (!videoTexture) throw new Error('Camera texture could not be allocated');
        gl.bindTexture(gl.TEXTURE_2D, videoTexture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      } else gl.bindTexture(gl.TEXTURE_2D, videoTexture);
      const resized = videoWidth !== video.videoWidth || videoHeight !== video.videoHeight;
      if (resized || options?.redefineTexture) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
        if (resized && gl.getError() !== gl.NO_ERROR) throw new Error('Camera frame could not be uploaded');
        if (resized) checkedVideoUpdate = false;
        videoWidth = video.videoWidth;
        videoHeight = video.videoHeight;
      } else {
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, video);
        if (!checkedVideoUpdate) {
          if (gl.getError() !== gl.NO_ERROR) throw new Error('Camera texture update failed');
          checkedVideoUpdate = true;
        }
      }
      image = video;
    },
    useDepth(source) {
      depthEnabled = Boolean(source);
      if (!source || depthUrl === source.currentSrc) return;
      gl.activeTexture(gl.TEXTURE1);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL);
      gl.activeTexture(gl.TEXTURE0);
      if (gl.getError() !== gl.NO_ERROR) throw new Error('Depth texture could not be uploaded');
      depthUrl = source.currentSrc;
    },
    draw(frame: Frame, width: number, height: number, scale: number) {
      if (!image) return;
      const effect = effectId[frame.effect];
      if (options?.specialize && effect !== activeEffect) {
        let selected = programs.get(effect);
        if (!selected) {
          selected = programFor(gl, fragment.replace('uniform int effect;', `const int effect = ${effect};`));
          programs.set(effect, selected);
        } else gl.useProgram(selected.program);
        activeProgram = selected;
        activeEffect = effect;
      }
      const { uniforms } = activeProgram;
      const w = Math.max(1, Math.round(width * scale));
      const h = Math.max(1, Math.round(height * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      const viewWidth = frame.comparison === 'side' ? width / 2 : width;
      const photoCrop = cover(image, viewWidth, height, frame.scene.focalPoint);
      gl.uniform4f(uniforms.crop, ...photoCrop);
      gl.uniform2f(uniforms.viewportSize, viewWidth, height);
      gl.uniform1i(uniforms.effect, effect);
      gl.uniform1i(uniforms.comparison, frame.comparison === 'side' ? 2 : frame.comparison === 'split' ? 1 : 0);
      gl.uniform1f(uniforms.position, frame.split);
      gl.uniform1f(uniforms.angle, frame.parameter * Math.PI / 180);
      gl.uniform1f(uniforms.parameter, frame.parameter);
      gl.uniform1f(uniforms.depthInverseMaximum, frame.scene.depth?.inverseMaximum ?? 1);
      gl.uniform1i(uniforms.hasDepth, Number(depthEnabled));
      gl.uniform1f(uniforms.waterline, waterlinePosition(frame.scene, photoCrop));
      gl.uniform1i(uniforms.reveal, Number(frame.reveal));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      for (const entry of textures.values()) gl.deleteTexture(entry.handle);
      textures.clear();
      if (videoTexture) gl.deleteTexture(videoTexture);
      gl.deleteTexture(depth);
      for (const { program } of programs.values()) gl.deleteProgram(program);
      programs.clear();
      if (!gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
