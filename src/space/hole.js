import { TRACE, GLOW, SHOW, DUST_VERTEX, DUST_FRAGMENT } from './shaders';
import { paths } from './paths';

const FULLSCREEN = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const FOCAL = 1.75;
const rest = () => new Promise(done => setTimeout(done));

function program(gl, vertex, fragment) {
  const p = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(p, shader);
  }
  gl.linkProgram(p);
  return p;
}

function uniforms(gl, p) {
  const found = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    const { name } = gl.getActiveUniform(p, i);
    found[name] = gl.getUniformLocation(p, name);
  }
  return found;
}

// Tileable smooth noise in five octaves, used for the gas in the disk.
async function noise() {
  const n = 256;
  const sum = new Float32Array(n * n * 2);
  let seed = 7;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const ease = q => q * q * (3 - 2 * q);
  for (let octave = 0; octave < 5; octave++) {
    await rest();
    const m = 8 << octave;
    const lattice = Float32Array.from({ length: m * m * 2 }, random);
    const gain = .5 ** (octave * .8);
    const at = (x, y, c) => lattice[((y % m) * m + x % m) * 2 + c];
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const X = x / n * m, Y = y / n * m, i = X | 0, j = Y | 0, u = ease(X - i), v = ease(Y - j);
        for (let c = 0; c < 2; c++) {
          sum[(y * n + x) * 2 + c] += gain * ((at(i, j, c) * (1 - u) + at(i + 1, j, c) * u) * (1 - v)
            + (at(i, j + 1, c) * (1 - u) + at(i + 1, j + 1, c) * u) * v - .5);
        }
      }
    }
  }
  const pixels = new Uint8Array(n * n * 4).fill(255);
  const byte = v => Math.max(0, Math.min(255, 128 + v * 150));
  for (let i = 0; i < n * n; i++) {
    pixels[i * 4] = byte(sum[i * 2]);
    pixels[i * 4 + 1] = byte(sum[i * 2 + 1]);
  }
  return pixels;
}

export class Hole {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl) return;
    Object.assign(this, { time: 40, yaw: 0, pitch: .145, spin: 0, roll: -.2, x: .5, y: .5, distance: 20, fade: 0, drift: 0, quality: 1 });
    // Some phones can only draw into half floats.
    this.float = gl.getExtension('EXT_color_buffer_float') ? gl.R11F_G11F_B10F : gl.getExtension('EXT_color_buffer_half_float') ? gl.RGBA16F : 0;
    this.parallel = gl.getExtension('KHR_parallel_shader_compile');
    this.programs = [program(gl, FULLSCREEN, TRACE), program(gl, FULLSCREEN, GLOW), program(gl, FULLSCREEN, SHOW), program(gl, DUST_VERTEX, DUST_FRAGMENT)];
    [this.light, this.glow] = [this.target(), this.target()];
  }

  // Resolves once everything is ready, in small steps, so the page never waits for it.
  async ready(sky) {
    const { gl } = this;
    const image = new Image();
    image.src = sky;
    const decoded = image.decode();
    this.noise = this.texture(gl.RGBA, 256, 256, gl.RGBA, gl.UNSIGNED_BYTE, await noise(), { repeat: true, mipmap: true });
    const { ROWS, STEPS, curve, leave } = await paths(rest);
    this.path = this.texture(gl.RG16F, STEPS, ROWS, gl.RG, gl.FLOAT, curve);
    this.leave = this.texture(gl.R32F, 1, ROWS, gl.RED, gl.FLOAT, leave, { sharp: true });
    while (this.parallel && !this.programs.every(p => gl.getProgramParameter(p, this.parallel.COMPLETION_STATUS_KHR))) {
      await new Promise(done => setTimeout(done, 30));
    }
    if (!this.programs.every(p => gl.getProgramParameter(p, gl.LINK_STATUS))) return false;
    [this.trace, this.soften, this.show, this.dust] = this.programs.map(p => ({ p, u: uniforms(gl, p) }));
    await decoded;
    this.sky = this.texture(gl.SRGB8_ALPHA8, image.width, image.height, gl.RGBA, gl.UNSIGNED_BYTE, image, { repeat: true, mipmap: true });
    return true;
  }

  texture(inside, w, h, format, type, pixels, { repeat, mipmap, sharp } = {}) {
    const { gl } = this, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, inside, w, h, 0, format, type, pixels);
    if (mipmap) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, sharp ? gl.NEAREST : mipmap ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, sharp ? gl.NEAREST : gl.LINEAR);
    const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return t;
  }

  // Something to draw into, sized later.
  target() {
    const { gl } = this;
    return { picture: gl.createTexture(), buffer: gl.createFramebuffer() };
  }

  fit(target, w, h, mipmap) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, target.picture);
    if (this.float) gl.texImage2D(gl.TEXTURE_2D, 0, this.float, w, h, 0, this.float === gl.RGBA16F ? gl.RGBA : gl.RGB, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmap ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.buffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target.picture, 0);
  }

  size(width, height, ratio) {
    const { canvas } = this;
    const W = Math.round(width * ratio), H = Math.round(height * ratio);
    // The gas is soft, so it is traced at a lower resolution than the cards are drawn.
    const w = Math.max(16, Math.round(width * Math.min(ratio, 1.5) * this.quality));
    const h = Math.max(16, Math.round(height * Math.min(ratio, 1.5) * this.quality));
    Object.assign(this, { width, height });
    if (canvas.width !== W || canvas.height !== H) Object.assign(canvas, { width: W, height: H });
    if (this.w === w && this.h === h) return;
    Object.assign(this, { w, h, gw: Math.ceil(w / 6), gh: Math.ceil(h / 6) });
    this.fit(this.light, w, h, true);
    this.fit(this.glow, this.gw, this.gh);
  }

  // How far away the shadow has this radius in pixels.
  distanceFor(radius) { return 2.598 / radius * FOCAL * this.height / 2; }

  use({ p, u }, textures) {
    const { gl } = this;
    gl.useProgram(p);
    Object.entries(textures).forEach(([name, texture], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(u[name], i);
    });
    return u;
  }

  frame(dt) {
    const { gl, w, h, canvas } = this;
    this.time += dt;
    this.yaw += this.spin * dt;
    this.spin *= Math.exp(-dt * 2);
    const pitch = this.pitch + Math.sin(this.time * .11) * .012;
    const cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    const F = [-sy * cp, -sp, -cy * cp], X = [cy, 0, -sy];
    const U = [F[2] * X[1] - F[1] * X[2], F[0] * X[2] - F[2] * X[0], F[1] * X[0] - F[0] * X[1]];
    const c = Math.cos(this.roll), s = Math.sin(this.roll);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.light.buffer);
    gl.viewport(0, 0, w, h);
    const view = (u) => {
      gl.uniform2f(u.R, w, h);
      gl.uniform2f(u.off, this.x * 2 - 1, 1 - this.y * 2);
      gl.uniform1f(u.D, this.distance);
      gl.uniform1f(u.T, this.time);
      gl.uniform1f(u.foc, FOCAL);
      gl.uniform1f(u.rs, 2.598 / this.distance * FOCAL);
      gl.uniform1f(u.drift, this.drift);
      gl.uniform3fv(u.F, F);
      gl.uniform3fv(u.X, X.map((v, i) => v * c + U[i] * s));
      gl.uniform3fv(u.U, U.map((v, i) => v * c - X[i] * s));
    };
    let u = this.use(this.trace, { N: this.noise, S: this.sky, P: this.path, E: this.leave });
    view(u);
    gl.uniform1f(u.lod, Math.max(0, Math.log2(this.distance * 700 / h / 17)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    view(this.use(this.dust, {}));
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.drawArrays(gl.POINTS, 0, this.width < 700 ? 35 : 70);
    gl.disable(gl.BLEND);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.glow.buffer);
    gl.viewport(0, 0, this.gw, this.gh);
    u = this.use(this.soften, { I: this.light.picture });
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform2f(u.R, w, h);
    gl.uniform2f(u.G, this.gw, this.gh);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    u = this.use(this.show, { I: this.light.picture, B: this.glow.picture });
    gl.uniform2f(u.R, canvas.width, canvas.height);
    gl.uniform1f(u.fade, this.fade);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose() { this.gl?.getExtension('WEBGL_lose_context')?.loseContext(); }
}
