// The drawing engine shared by heads, hands, jumpers and legs.
// Pass 1 finds the 3D surface and paints it (flat colour, one shadow tone, soft light).
// Pass 2 adds the ink lines: a dark outline around it and thinner lines where one part lies over another.
const Engine = (() => {
  const vec = {
    add: (a, b, k = 1) => a.map((v, i) => v + b[i] * k),
    sub: (a, b) => a.map((v, i) => v - b[i]),
    mul: (a, k) => a.map((v) => v * k),
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    len: (a) => Math.hypot(...a),
    unit: (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); },
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const VERTEX = `#version 300 es
in vec2 a; out vec2 v;
void main() { v = a; gl_Position = vec4(a, 0, 1); }`;

  // surface = GLSL of pass 1 (writes oC = colour + part, oG = normal + depth), ink = GLSL of pass 2
  function create(surface, ink) {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
    if (!gl) throw Error("No WebGL2: start Chrome with a GPU, or with --software in tools/render.js");
    if (!gl.getExtension("EXT_color_buffer_float")) throw Error("This GPU cannot draw to float textures");
    const program = (fragment) => {
      const p = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]]) {
        const s = gl.createShader(type);
        gl.shaderSource(s, source);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      }
      gl.bindAttribLocation(p, 0, "a");
      gl.linkProgram(p);
      return p;
    };
    const p1 = program(surface), p2 = program(ink);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const buffer = gl.createFramebuffer();
    let colour, geometry, size = 0;

    function resize(s) {
      if (size === s) return;
      size = canvas.width = canvas.height = s;
      for (const t of [colour, geometry]) if (t) gl.deleteTexture(t); // a long film asks for many sizes: the old ones would fill the memory
      const texture = (type, inside) => {
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, inside, s, s, 0, gl.RGBA, type, null);
        for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
        for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
        return t;
      };
      colour = texture(gl.UNSIGNED_BYTE, gl.RGBA8);
      geometry = texture(gl.FLOAT, gl.RGBA32F);
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colour, 0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, geometry, 0);
    }
    // values: { name: [kind, value] } with kind 1f, 1i, 2f, 3f, 4f (flat arrays allowed) or mat3
    function set(p, values) {
      for (const [name, [kind, value]] of Object.entries(values)) {
        const at = gl.getUniformLocation(p, name);
        if (kind === "1f") gl.uniform1f(at, value);
        else if (kind === "1i") gl.uniform1i(at, value);
        else if (kind === "mat3") gl.uniformMatrix3fv(at, false, value);
        else gl[`uniform${kind}v`](at, value);
      }
    }
    return {
      canvas,
      lost: () => gl.isContextLost(),
      surface(s, values) {
        resize(s);
        gl.useProgram(p1);
        gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
        gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
        gl.viewport(0, 0, s, s);
        set(p1, values);
        gl.disable(gl.BLEND);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      ink(values) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, size, size);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(p2);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, geometry);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, colour);
        set(p2, { C: ["1i", 0], G: ["1i", 1], px: ["2f", [1 / size, 1 / size]], ...values });
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
    };
  }
  // A graphics card now and then gives back an EMPTY picture, mostly in the first seconds. So every picture is weighed (an empty one is a very
  // short text) and drawn again if needed. once = draws it and gives the canvas back. Always take pictures from the card with this one.
  const blanks = {}, blank = (n) => (blanks[n] ??= Object.assign(document.createElement("canvas"), { width: n, height: n }).toDataURL().length);
  function sure(once, what) {
    for (let i = 0; i < 12; i++) { const canvas = once(), url = canvas.toDataURL(); if (url.length > blank(canvas.width) * 1.1 + 250) return url; }
    throw Error(`The graphics card gives back an empty picture: ${what}`);
  }
  // An SVG text as a picture that is ready to paint on a canvas. Some browsers say "ready" a moment before the hands inside the SVG are:
  // that is tried out once with a red dot, and there every picture waits a little longer. Always use this one, or a hand can be missing.
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let tried, late = false, corner;
  async function load(svg, slow) {
    const i = new Image();
    i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    await i.decode();
    if (slow) {
      corner ??= Object.assign(document.createElement("canvas"), { width: 32, height: 32 });
      for (let n = 0; n < 6; n++) { corner.getContext("2d").drawImage(i, 0, 0, 32, 32); await wait(25); }
    }
    return i;
  }
  async function tryOut() {
    const canvas = (n) => Object.assign(document.createElement("canvas"), { width: n, height: n }), dot = canvas(4), test = canvas(8);
    const d = dot.getContext("2d"), x = test.getContext("2d");
    d.fillStyle = "#f00"; d.fillRect(0, 0, 4, 4);
    try { x.drawImage(await load(`<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><image width="8" height="8" href="${dot.toDataURL()}"/></svg>`), 0, 0); late = x.getImageData(4, 4, 1, 1).data[0] < 200; } catch { late = true; }
  }
  async function picture(svg) { await (tried ??= tryOut()); return load(svg, late); }
  // A graphics card can drop out and come back (a phone, a sleeping computer). The old engine stays empty for ever then, so a new one is made.
  const ready = (engine, surface, ink) => (engine && !engine.lost() ? engine : create(surface, ink));
  return { create, ready, vec, hex, sure, picture };
})();
