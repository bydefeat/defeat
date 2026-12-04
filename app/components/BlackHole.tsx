import { useEffect, useRef } from 'react';

// Particle accretion ring on a 4px dot grid, simulated and drawn on the GPU (WebGL2).
// Particles are splatted into a low-res heat buffer that fades every frame (trails), then colour-mapped.
const CELL = 4;
const N = 20000;
const CORE = 1500;
const SECOND = 700;
const GLOW = 1100;
const RIM = CORE + SECOND + GLOW;
const WALL = 2600; // far inner wall seen through the hole (thickness)
const SPOTS = 4;
const SPOT_N = 90;
const TILT = 0.28;
const FLAT = 0.12;
const DEPTH = 0.05; // wall height, in ring radii
const SPIN = 0.12;
const DECAY = 0.86;

const rnd = Math.random;
const gauss = () => (rnd() + rnd() + rnd() - 1.5) * 2;

// Kinds: 0 core, 1 second ring, 2 glow, 3 disk (falls inward), 4 wall, 5 wall bottom edge, 6 hot spot.
const PARTICLE_VS = `#version 300 es
in vec4 aP; // r, angle, z, brightness
in vec2 aK; // kind, seed
uniform float uT, uGain, uS, uScale;
uniform vec2 uC, uRes;
out float vV;
const float TILT = ${TILT.toFixed(4)}, FLAT = ${FLAT.toFixed(4)}, SPIN = ${SPIN.toFixed(4)}, TAU = 6.2831853;
float hash(float n) { return fract(sin(n) * 43758.5453); }
float gauss(float s) { return (hash(s) + hash(s + 1.7) + hash(s + 3.1) - 1.5) * 2.0; }
void main() {
  float k = aK.x;
  float r = aP.x, a, z = aP.z, v = aP.w;
  if (k == 3.0) {
    // Exponential infall r = R e^(-0.006 t), respawning at R; angle is the exact orbit integral.
    float T = log(r / 1.03) / 0.006;
    float ph = mod(uT + aK.y * T, T);
    r = aP.x * exp(-0.006 * ph);
    a = aP.y + SPIN * pow(aP.x, -1.5) * (exp(0.009 * ph) - 1.0) / 0.009;
  } else if (k == 6.0) {
    float s = floor(aK.y);
    float f = floor(uT * 60.0) * 0.1 + float(gl_VertexID) * 1.31;
    a = s / ${SPOTS}.0 * TAU + uT * (0.35 + s * 0.06) + gauss(f) * 0.01;
    r = 1.0 + abs(gauss(f + 7.0)) * 0.005;
    z = gauss(f + 13.0) * 0.002;
    v = 1.4 * (0.8 + 0.4 * sin(uT * 2.0 + s * 1.7));
  } else {
    a = aP.y + uT * SPIN / (r * sqrt(r));
  }
  if (k < 6.0) v *= 0.6 + 0.4 * sin(a + 1.2);
  if (k < 2.0) v *= 1.0 + 0.18 * sin(uT * 1.1);
  // The wall is only visible on the far side, through the hole.
  if (k >= 4.0 && k < 6.0 && sin(a) > -0.05) { gl_Position = vec4(2.0, 2.0, 0.0, 1.0); return; }
  float X = r * cos(a);
  float Y = r * sin(a) * FLAT + z;
  vec2 p = floor(uC + uS * vec2(X * cos(TILT) - Y * sin(TILT), X * sin(TILT) + Y * cos(TILT))) + 0.5;
  gl_Position = vec4(p.x / uRes.x * 2.0 - 1.0, 1.0 - p.y / uRes.y * 2.0, 0.0, 1.0);
  gl_PointSize = 1.0;
  vV = v * uGain / uScale;
}`;

const PARTICLE_FS = `#version 300 es
precision mediump float;
in float vV;
out vec4 o;
void main() { o = vec4(vV); }`;

const QUAD_VS = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

// Heat buffer fade: what trails behind the particles.
const FADE_FS = `#version 300 es
precision mediump float;
uniform sampler2D uH;
uniform float uFade, uEps;
out vec4 o;
void main() { o = vec4(max(texelFetch(uH, ivec2(gl_FragCoord.xy), 0).r * uFade - uEps, 0.0)); }`;

// Colour map plus twinkling stars.
const SHOW_FS = `#version 300 es
precision mediump float;
uniform sampler2D uH;
uniform float uT, uDark, uScale;
out vec4 o;
float hash(vec2 q) { q = fract(q * vec2(123.34, 456.21)); q += dot(q, q + 45.32); return fract(q.x * q.y); }
void main() {
  float v = texelFetch(uH, ivec2(gl_FragCoord.xy), 0).r * uScale;
  float s = hash(floor(gl_FragCoord.xy));
  if (s > 0.9964) v = max(v, (0.1 + 0.4 * fract(s * 97.3)) * (0.6 + 0.4 * sin(uT * 1.5 + s * 60.0)));
  if (v < 0.02) { o = vec4(0.0); return; }
  float a = min(v, 1.0);
  float hot = uDark * clamp((v - 1.0) * 0.5, 0.0, 1.0);
  vec3 red = vec3(231.0, 32.0, 35.0) / 255.0;
  vec3 c = red + (1.0 - red) * hot * vec3(1.0, 0.75, 0.75);
  o = vec4(c * a, a);
}`;

export function BlackHole() {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = boxRef.current!;
    const canvas = canvasRef.current!;
    const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false });
    if (!gl) return; // no WebGL2: the hero simply has no ring
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Float heat buffers where supported; otherwise 8-bit, stored at 1/4 for headroom and nudged to zero
    // each frame so rounding cannot leave faint trails behind forever.
    const float = !!gl.getExtension('EXT_color_buffer_float');
    const scale = float ? 1 : 4;

    const program = (vs: string, fs: string) => {
      const p = gl.createProgram()!;
      for (const [type, src] of [
        [gl.VERTEX_SHADER, vs],
        [gl.FRAGMENT_SHADER, fs],
      ] as const) {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      }
      gl.linkProgram(p);
      return p;
    };
    const parts = program(PARTICLE_VS, PARTICLE_FS);
    const fade = program(QUAD_VS, FADE_FS);
    const show = program(QUAD_VS, SHOW_FS);
    const U = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);

    // Particle attributes, generated once; all motion is computed in the vertex shader.
    const total = N + WALL + SPOTS * SPOT_N;
    const P = new Float32Array(total * 4);
    const K = new Float32Array(total * 2);
    for (let i = 0; i < total; i++) {
      let r = 1;
      let z = 0;
      let b = 1;
      let kind = 3;
      let seed = rnd();
      if (i < CORE) {
        kind = 0;
        r = 1 + Math.abs(gauss()) * 0.004;
        z = gauss() * 0.0015;
        b = 1.1 + rnd() * 0.7;
      } else if (i < CORE + SECOND) {
        kind = 1;
        r = 1.032 + Math.abs(gauss()) * 0.003;
        z = gauss() * 0.0015;
        b = 0.55 + rnd() * 0.35;
      } else if (i < RIM) {
        kind = 2;
        r = 1 + gauss() * 0.045;
        z = gauss() * 0.01;
        b = 0.15 + rnd() * 0.3;
      } else if (i < N) {
        r = 1.03 + 2.4 * rnd() ** 1.6;
        z = (gauss() * 0.05 + rnd() * 0.22) * (r - 1);
        b = (0.25 + rnd() * 0.75) * Math.exp(-(r - 1) * 0.7);
      } else if (i < N + WALL) {
        // Wall face between the rim and the bottom edge; a fifth of it forms the bright bottom line.
        const edge = i - N < WALL / 5;
        kind = edge ? 5 : 4;
        r = 1 + Math.abs(gauss()) * 0.002;
        z = edge ? DEPTH + gauss() * 0.002 : rnd() * DEPTH;
        b = edge ? 0.9 + rnd() * 0.5 : 0.12 + rnd() * 0.25;
      } else {
        kind = 6;
        seed = Math.floor((i - N - WALL) / SPOT_N);
      }
      P.set([r, rnd() * Math.PI * 2, z, b], i * 4);
      K.set([kind, seed], i * 2);
    }
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    for (const [data, name, size] of [
      [P, 'aP', 4],
      [K, 'aK', 2],
    ] as const) {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(parts, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    }
    const quad = gl.createVertexArray();
    gl.bindVertexArray(quad);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    for (const p of [fade, show]) {
      const loc = gl.getAttribLocation(p, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    }

    // Two heat buffers, swapped every frame.
    let w = 0;
    let h = 0;
    let tex: WebGLTexture[] = [];
    let fbo: WebGLFramebuffer[] = [];
    let cur = 0;
    const resize = () => {
      w = Math.ceil(box.clientWidth / CELL);
      h = Math.ceil(box.clientHeight / CELL);
      if (!w || !h) return;
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = `${w * CELL}px`;
      canvas.style.height = `${h * CELL}px`;
      tex.forEach((t) => gl.deleteTexture(t));
      fbo.forEach((f) => gl.deleteFramebuffer(f));
      tex = [0, 1].map(() => {
        const t = gl.createTexture()!;
        gl.bindTexture(gl.TEXTURE_2D, t);
        if (float) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
        else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        return t;
      });
      fbo = tex.map((t) => {
        const f = gl.createFramebuffer()!;
        gl.bindFramebuffer(gl.FRAMEBUFFER, f);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        return f;
      });
    };

    const t0 = performance.now();
    const step = (dt: number, t: number) => {
      if (!w) return;
      const next = 1 - cur;
      gl.viewport(0, 0, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo[next]);
      gl.disable(gl.BLEND);
      gl.useProgram(fade);
      gl.bindVertexArray(quad);
      gl.bindTexture(gl.TEXTURE_2D, tex[cur]);
      gl.uniform1f(U(fade, 'uFade'), DECAY ** (dt * 60));
      gl.uniform1f(U(fade, 'uEps'), float ? 0.001 : 1 / 255);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Same composition as before: the ring's left tip sits at (55%, 15%) of the hero.
      const S = Math.max(0.55 * w, 0.45 * h);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(parts);
      gl.bindVertexArray(vao);
      gl.uniform1f(U(parts, 'uT'), t);
      gl.uniform1f(U(parts, 'uGain'), dt * 60 * 0.4);
      gl.uniform1f(U(parts, 'uS'), S);
      gl.uniform1f(U(parts, 'uScale'), scale);
      gl.uniform2f(U(parts, 'uC'), 0.55 * w + S * Math.cos(TILT), 0.15 * h + S * Math.sin(TILT));
      gl.uniform2f(U(parts, 'uRes'), w, h);
      gl.drawArrays(gl.POINTS, 0, total);
      cur = next;
    };

    const draw = (t: number) => {
      if (!w) return;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      gl.disable(gl.BLEND);
      gl.useProgram(show);
      gl.bindVertexArray(quad);
      gl.bindTexture(gl.TEXTURE_2D, tex[cur]);
      gl.uniform1f(U(show, 'uT'), t);
      gl.uniform1f(U(show, 'uScale'), scale);
      gl.uniform1f(U(show, 'uDark'), document.documentElement.classList.contains('dark') ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    let raf = 0;
    let last = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const t = (now - t0) / 1000;
      step(dt, t);
      draw(t);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (raf || reduce) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) {
        for (let k = 0; k < 40; k++) step(1 / 60, k / 60);
        draw(0);
      }
    });
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()));
    ro.observe(box);
    io.observe(box);
    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const dot = `linear-gradient(90deg, #000 ${CELL - 1}px, transparent 0), linear-gradient(#000 ${CELL - 1}px, transparent 0)`;
  return (
    <div ref={boxRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="block opacity-100 transition-opacity duration-1000 starting:opacity-0"
        style={{
          imageRendering: 'pixelated',
          maskImage: dot,
          maskSize: `${CELL}px ${CELL}px`,
          maskComposite: 'intersect',
          WebkitMaskImage: dot,
          WebkitMaskSize: `${CELL}px ${CELL}px`,
          WebkitMaskComposite: 'source-in',
        }}
      />
    </div>
  );
}
