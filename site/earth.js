/*! JobPulse, © 2026 Bhanu Prakash. All rights reserved. */
// The flight between two pages: Germany moves to the middle and away from us until the whole earth is there, and the earth turns.
// The graphics chip draws the earth from one flat picture, earth.webp (borders: Natural Earth, public domain).
const PIXEL = `precision highp float; uniform sampler2D map; uniform vec2 middle; uniform float radius, lat, lon, fade;
void main() {
  vec2 v = (gl_FragCoord.xy - middle) / radius; float r = dot(v, v); vec3 gold = vec3(.94, .72, .3);
  if (r > 1.) { float far = (sqrt(r) - 1.) * 9.; gl_FragColor = vec4(gold * .55, .55) * exp(-far * 1.6) * fade * .8; return; }
  vec3 n = vec3(v, sqrt(1. - r)); float y = n.y * cos(lat) + n.z * sin(lat), z = n.z * cos(lat) - n.y * sin(lat);
  vec3 land = texture2D(map, vec2((lon + atan(n.x, z)) / 6.2831853 + .5, .5 - asin(clamp(y, -1., 1.)) / 3.1415927)).rgb;
  float sun = max(dot(n, normalize(vec3(-.45, .55, .7))), 0.), edge = pow(1. - n.z, 3.);
  gl_FragColor = vec4(land * (.35 + 1.15 * sun) + gold * (edge * .6 + pow(sun, 24.) * .07), 1.) * fade;
}`;
export const part = (from, to, t) => { const x = Math.max(0, Math.min(1, (t - from) / (to - from))); return x * x * (3 - 2 * x); };
const AWAY = 2100, HOME = 1500; // milliseconds

// map: the element with the map. place(): where the middle of Germany is on the screen and how many pixels one unit of the map has; null when the map rests.
// Returns fly(home), which gives a promise, and fly.stop(), which jumps to the end. Without a graphics chip or the picture there is no flight.
export function prepareFlight(map, place) {
  const canvas = document.createElement("canvas"), gl = canvas.getContext("webgl", { alpha: true, antialias: false, failIfMajorPerformanceCaveat: true }), set = {}, picture = new Image();
  let ready = false, hurry = null;
  canvas.id = "earth"; canvas.hidden = true; canvas.ariaHidden = "true"; document.body.append(canvas);

  function setUp() {
    const program = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, "attribute vec2 at; void main() { gl_Position = vec4(at, 0., 1.); }"], [gl.FRAGMENT_SHADER, PIXEL]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s); }
    gl.linkProgram(program); gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, "at"); gl.vertexAttribPointer(gl.getAttribLocation(program, "at"), 2, gl.FLOAT, false, 0, 0);
    for (const u of ["middle", "radius", "lat", "lon", "fade"]) set[u] = gl.getUniformLocation(program, u);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    ready = gl.getProgramParameter(program, gl.LINK_STATUS);
  }
  if (gl) {
    picture.onload = setUp; picture.src = "earth.webp";
    canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); ready = false; }); canvas.addEventListener("webglcontextrestored", setUp);
  }

  function fly(home = false) {
    const from = ready && !hurry && !document.hidden && place();
    if (!from) return Promise.resolve();
    const wide = innerWidth, high = innerHeight, sharp = Math.min(devicePixelRatio || 1, Math.sqrt(2.2e6 / (wide * high))), frame = map.getBoundingClientRect();
    const near = from.size * 15, far = Math.min(wide * .4, high * .34), rad = Math.PI / 180;
    canvas.width = wide * sharp; canvas.height = high * sharp; gl.viewport(0, 0, canvas.width, canvas.height);
    canvas.hidden = false; document.body.classList.add("flying");
    map.style.transformOrigin = `${from.x - frame.left}px ${from.y - frame.top}px`;
    return new Promise(done => {
      let start = 0, over = false;
      function show(t) { // 0: the map, 1: the earth has turned once
        const size = (far / near) ** part(.05, .58, t), go = part(0, .32, t), turn = Math.max(0, (t - .34) / .66) ** 2, x = from.x + (wide / 2 - from.x) * go, y = from.y + (high / 2 - from.y) * go;
        map.style.transform = `translate(${x - from.x}px, ${y - from.y}px) scale(${size})`; map.style.opacity = 1 - part(.3, .46, t);
        const values = { radius: near * size * (1 + .3 * part(.84, 1, t)), lat: (51 - 31 * part(.34, .8, t)) * rad, lon: (10.4 - 345 * turn) * rad, fade: part(.14, .36, t) * (1 - part(.86, 1, t)) };
        for (const [k, v] of Object.entries(values)) gl.uniform1f(set[k], k === "radius" ? v * sharp : v);
        gl.uniform2f(set.middle, x * sharp, (high - y) * sharp); gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      function end() {
        if (over) return;
        over = true; hurry = null; canvas.hidden = true; document.body.classList.remove("flying");
        map.style.transform = map.style.opacity = map.style.transformOrigin = ""; done();
      }
      hurry = end;
      requestAnimationFrame(function step(now) {
        start ||= now; if (over) return;
        const t = (now - start) / (home ? HOME : AWAY);
        if (t >= 1 || !ready) return end();
        show(home ? .93 * (1 - t) : t); requestAnimationFrame(step);
      });
      show(home ? .93 : 0);
    });
  }
  fly.stop = () => hurry?.();
  return fly;
}
