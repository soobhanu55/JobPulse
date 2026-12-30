/*! JobPulse, © 2026 Bhanu Prakash. All rights reserved. */
// The map on the front page. Every colored dot is one open job and stands in its city, so cities become towers.
// Jobs that are remote or in a place we do not know are not on it. The graphics chip draws it.
const PLACES = `Berlin 52.52 13.4;Stuttgart 48.78 9.18;München 48.14 11.58;Hamburg 53.55 9.99;Sindelfingen 48.71 9;Frankfurt am Main 50.11 8.68;Braunschweig 52.27 10.52;Augsburg 48.37 10.9;Köln 50.94 6.96;Wolfsburg 52.42 10.79;Bremen 53.08 8.8;Düsseldorf 51.23 6.78;Hannover 52.37 9.73;Freiburg 47.99 7.85;Darmstadt 49.87 8.65;Münster 51.96 7.63;Karlsruhe 49.01 8.4;Dresden 51.05 13.74;Essen 51.46 7.01;Herzogenaurach 49.57 10.88;Aachen 50.78 6.08;Waldkirch 48.09 7.96;Regensburg 49.01 12.1;Dortmund 51.51 7.47;Böblingen 48.68 9.01;Klünenberg 53.72 9.6;Paderborn 51.72 8.75;Sulzbach-Rosenberg 49.5 11.74;Rastatt 48.86 8.2;Oberpfaffenhofen 48.08 11.28;Oberhausen 51.47 6.85;Ilmenau 50.69 10.91;Affalterbach 48.92 9.32;Bühl 48.7 8.14;Mannheim 49.49 8.47;Bielefeld 52.02 8.53;Bayreuth 49.95 11.58;Freising 48.4 11.75;Donaueschingen 47.95 8.5;Leipzig 51.34 12.37;Heidelberg 49.4 8.67;Nürnberg 49.45 11.08;Esslingen 48.74 9.31;Kiel 54.32 10.13;Wuppertal 51.26 7.15;Jena 50.93 11.59;Pfinztal 48.99 8.53;Metzingen 48.54 9.28;Ettlingen 48.94 8.41;Kassel 51.31 9.48;Bonn 50.73 7.1;Wiesbaden 50.08 8.24;Parsdorf 48.14 11.79;Mainz 50 8.27;Salzgitter 52.15 10.33;Chemnitz 50.83 12.92;Saarbrücken 49.24 7;Zeulenroda-Triebes 50.65 11.98;Schweinfurt 50.05 10.23;Würzburg 49.79 9.95;St. Ingbert 49.28 7.12;Halle 51.48 11.97;Trauen 52.92 10.17;Bochum 51.48 7.22;Stralsund 54.31 13.08;Erlangen 49.6 11;Hildesheim 52.15 9.95;Ludwigsburg 48.9 9.19;Neuburg an der Donau 48.73 11.19;Rostock 54.09 12.1;Wachtberg 50.63 7.11;Stade 53.6 9.48;Ulm 48.4 9.99;Cottbus 51.76 14.33;Heilbronn 49.14 9.22;Aichach 48.46 11.13;Gilching 48.11 11.29;Siegen 50.87 8.02;Efringen-Kirchen 47.65 7.57;Passau 48.57 13.43;Soltau 52.99 9.84;Straubing 48.88 12.57;Offenbach am Main 50.1 8.76;Warstein 51.45 8.35;Stockdorf 48.09 11.4;Reute 48.08 7.83;Sinsheim 49.25 8.88;Manching 48.72 11.5;Erfurt 50.98 11.03;Thüringen 50.9 11.03;Offenburg 48.47 7.94;Mönsheim 48.87 8.86;Potsdam 52.4 13.06;Erkrath 51.22 6.91;Trier 49.75 6.64;Remscheid 51.18 7.19;Ober-Ramstadt 49.83 8.75;Gräfelfing 48.12 11.43;Friedrichshafen 47.65 9.48;Ludwigshafen 49.48 8.44;Lübeck 53.87 10.69;Esslingen am Neckar 48.74 9.31;St. Georgen im Schwarzwald 48.12 8.33;Garching 48.25 11.65;Holzminden 51.83 9.45;Neubrandenburg 53.56 13.26;Utting 48.03 11.09;Oldenburg 53.14 8.21;Lampoldshausen 49.26 9.38;Mülheim an der Ruhr 51.43 6.88;Mülheim 51.43 6.88;Moers 51.45 6.63;Immenstaad am Bodensee 47.67 9.37;Leverkusen 51.05 7;Duisburg 51.43 6.76;Ratingen 51.3 6.85;Denzlingen 48.07 7.88;Mücke 50.62 9.03;Fulda 50.55 9.68;Kitzingen 49.74 10.16;Schkopau 51.39 11.97;Duderstadt 51.51 10.26;Freistatt 52.62 8.65;Konstanz 47.66 9.18;Rhauderfehn 53.13 7.57;Bad Kreuznach 49.84 7.87;Donauwörth 48.72 10.78;Taufkirchen 48.05 11.62;Kabelsketal 51.46 12.13;Pulsnitz 51.18 14.01;Kempten 47.73 10.32;Lauf an der Pegnitz 49.51 11.28;Kaiserslautern 49.44 7.77;Stockelsdorf 53.89 10.65;Dachau 48.26 11.43;Osnabrück 52.28 8.05;Neuss 51.2 6.69;Schorndorf 48.8 9.53;Neunkirchen 49.34 7.18;Tübingen 48.52 9.06;Germersheim 49.22 8.37;Isny im Allgäu 47.69 10.04;Ingolstadt 48.76 11.42;Gummersbach 51.03 7.56;Fürstenwalde 52.36 14.06;Solingen 51.17 7.08;Fellbach 48.81 9.28;Lemgo 52.03 8.9;Goslar 51.91 10.43;Quickborn 53.73 9.9;Rendsburg 54.3 9.66;Radolfzell 47.74 8.97;Gaimersheim 48.81 11.37;Kornwestheim 48.86 9.18;Bad Vilbel 50.18 8.74;Dorsten 51.66 6.97;Glinde 53.54 10.2;Cochstedt 51.88 11.41;Hamm 51.68 7.82;Erding 48.31 11.91;Herne 51.54 7.22;Worms 49.63 8.36;Eschwege 51.18 10.05;Hürth 50.87 6.87;Hagen 51.36 7.47;Rheinbach 50.63 6.95;Halberstadt 51.9 11.05;Delmenhorst 53.05 8.63;Coesfeld 51.94 7.17;Albstadt 48.21 9.02;Zittau 50.9 14.81;Bocholt 51.84 6.62;Bitterfeld-Wolfen 51.65 12.29;Bamberg 49.89 10.89;Wetzlar 50.56 8.5;Villingen-Schwenningen 48.06 8.49;Schwerin 53.63 11.41;Starnberg 48 11.34;Flensburg 54.78 9.44;Magdeburg 52.12 11.63;Koblenz 50.36 7.59;Aschaffenburg 49.97 9.15;Göttingen 51.54 9.93;Memmingen 47.98 10.18;Fürth 49.48 10.99;Ansbach 49.3 10.57;Celle 52.62 10.08;Bautzen 51.18 14.42;Lüneburg 53.25 10.41;Cuxhaven 53.86 8.69;Bremerhaven 53.55 8.58;Krefeld 51.33 6.56;Mönchengladbach 51.19 6.44;Lingen 52.52 7.32;Jülich 50.92 6.36;Walldorf 49.31 8.64;Güstrow 53.79 12.18;Sassnitz 54.52 13.64;Anklam 53.86 13.69;Burghausen 48.17 12.83;Cham 49.22 12.66;Singen 47.76 8.84;Landau 49.2 8.12;Bruchsal 49.12 8.6;Arnsberg 51.4 8.06;Lüdenscheid 51.22 7.63;Wesel 51.66 6.62;Gifhorn 52.48 10.55;Hennigsdorf 52.64 13.2;Arnstadt 50.83 10.95;Wolfenbüttel 52.16 10.54;Neckarsulm 49.19 9.22;Leonberg 48.8 9.01;Gerlingen 48.8 9.06;Schönefeld 52.39 13.5;Spandau 52.54 13.2;Adlershof 52.44 13.55;Leuna 51.32 12.02;Gersthofen 48.42 10.87;Ismaning 48.23 11.67;Eschborn 50.14 8.57;Neu-Isenburg 50.05 8.69;Filderstadt 48.66 9.22;Ostfildern 48.72 9.26;Titisee-Neustadt 47.91 8.21;Forchheim 49.72 11.06;Cloppenburg 52.85 8.04;Torgelow 53.63 14.01;Sömmerda 51.16 11.12;Lübbenau 51.87 13.97;Ludwigsfelde 52.3 13.26;Königs Wusterhausen 52.3 13.63;Velbert 51.34 7.04;Hilden 51.17 6.93;Dormagen 51.1 6.84`;
const BORDER = [8.65,54.9,9.45,54.82,9.95,54.8,10.02,54.5,10.95,54.38,11.1,54.2,10.8,53.95,11.4,53.95,12.1,54.18,12.5,54.45,13,54.44,13.45,54.68,13.7,54.3,14.2,53.92,14.28,53.7,14.42,53.3,14.15,52.95,14.63,52.6,14.55,52.3,14.75,52.05,14.6,51.8,14.75,51.5,15.03,51.28,14.82,50.88,14.3,51.02,13.5,50.7,12.95,50.4,12.5,50.38,12.1,50.3,12.5,49.95,12.4,49.75,12.65,49.43,13.05,49.25,13.4,48.98,13.83,48.77,13.5,48.55,13.42,48.35,12.95,48.2,12.75,48.1,13,47.85,13.05,47.5,12.75,47.65,12.2,47.6,11.6,47.58,11.1,47.4,10.45,47.55,10.2,47.28,9.95,47.53,9.55,47.53,9.2,47.66,8.6,47.78,8.4,47.58,7.6,47.57,7.55,47.9,7.6,48.15,7.8,48.55,8.2,48.95,7.45,49.17,6.75,49.15,6.4,49.46,6.5,49.8,6.13,50.1,6.4,50.33,6.1,50.75,5.95,51.05,6.2,51.4,5.97,51.8,6.7,51.9,6.8,52.1,7.05,52.25,6.7,52.5,7.05,52.65,7.2,53.2,7.05,53.35,7.1,53.6,8,53.72,8.15,53.45,8.5,53.55,8.65,53.88,9,53.88,8.85,54.1,8.6,54.3,8.95,54.5,8.65,54.7];
export const FAMILY = { it: "tech", data: "tech", eng: "make", arch: "make", env: "make", sci: "care", health: "care", fin: "firm", biz: "firm", adm: "firm", law: "firm", hr: "firm", log: "firm", mkt: "idea", media: "idea", des: "idea" };
export const familyOf = job => FAMILY[job.a[0]] ?? "folk";

const flat = (lat, lon) => [(lon - 10.45) * .157, (51.15 - lat) * .25]; // about the true shape of the country, two units high
const CITY = Object.fromEntries(PLACES.split(";").map(p => { const [, name, lat, lon] = p.match(/^(.+) (\S+) (\S+)$/); return [name, flat(+lat, +lon)]; }));
const inside = (lat, lon) => { let is = false; for (let i = 0, j = BORDER.length - 2; i < BORDER.length; j = i, i += 2) { const [x, y, u, v] = [BORDER[i], BORDER[i + 1], BORDER[j], BORDER[j + 1]]; if (y > lat !== v > lat && lon < (u - x) * (lat - y) / (v - y) + x) is = !is; } return is; };

const VERTEX = `
attribute vec3 home, color; attribute vec2 lit; attribute float city, late;
uniform float time, light, rise, dot, hot, turn, size; uniform vec2 middle, screen;
varying vec4 paint;
const float tilt = 1.;
void main() {
  float up = clamp(rise * 1.7 - late * .7, 0., 1.), on = mix(lit.x, lit.y, light), near = hot >= 0. && abs(city - hot) < .5 ? 1. : 0.;
  bool job = city > -.5;
  vec3 p = vec3(home.x, home.y * up + (job ? (1. - up) * (1. - up) * .9 : 0.), home.z);
  p.y += near * .03 * (1. + sin(time * 6. - p.y * 30.));
  float x = p.x * cos(turn) + p.z * sin(turn), z = p.z * cos(turn) - p.x * sin(turn);
  float y = p.y * cos(tilt) - z * sin(tilt), depth = p.y * sin(tilt) + z * cos(tilt), k = 3.4 / (3.4 - depth);
  vec2 at = middle + vec2(x, -y) * k * size;
  gl_Position = vec4(at.x / screen.x * 2. - 1., 1. - at.y / screen.y * 2., -depth * .1, 1.);
  gl_PointSize = dot * k * (job ? mix(.62, 1.15, on) : .55) * (1. + near * .35);
  paint = job ? vec4(mix(vec3(.4, .41, .47), color * (.86 + .3 * p.y), max(on, near)), mix(.5, 1., max(on, near))) : vec4(.72, .74, .8, .42);
}`;
const PIXEL = `precision mediump float; varying vec4 paint; void main() { float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(paint.rgb, 1.) * (paint.a * smoothstep(.5, .4, d)); }`;

const TILT = 1, STEP = .021, base = n => n < 6 ? 1 : n < 40 ? 2 : n < 120 ? 3 : 4; // a tower is a few dots wide, so a big city becomes a skyscraper and not a needle

// Draws on the canvas inside the frame, below its caption. Returns null when the browser cannot draw it fast; the page works without it.
export function drawMap(canvas, frame, jobs, { spot, pick, halo }) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  if (!gl) return null;

  const names = [], count = {}, room = {}, rows = [], cityOf = j => j.ci.find(x => x in CITY), placed = jobs.filter(cityOf);
  for (const j of placed) room[cityOf(j)] = (room[cityOf(j)] ?? 0) + 1;
  const css = getComputedStyle(document.documentElement), tint = Object.fromEntries(["tech", "make", "care", "firm", "idea", "folk"].map(f => { const h = parseInt(css.getPropertyValue(`--${f}`).trim().slice(1), 16); return [f, [h >> 16 & 255, h >> 8 & 255, h & 255].map(v => v / 255)]; }));
  for (const j of placed) {
    const c = cityOf(j), n = count[c] = (count[c] ?? -1) + 1, wide = base(room[c]), at = n % (wide * wide), row = Math.floor(n / (wide * wide));
    if (!n) names.push(c);
    rows.push(CITY[c][0] + (at % wide - (wide - 1) / 2) * STEP, .02 + row * STEP, CITY[c][1] + (Math.floor(at / wide) - (wide - 1) / 2) * STEP, ...tint[familyOf(j)], names.indexOf(c), n * .618 % 1);
  }
  for (let lat = 47.2; lat < 55; lat += .155) for (let lon = 5.8; lon < 15.1; lon += .247) if (inside(lat, lon)) { const [x, z] = flat(lat, lon); rows.push(x, 0, z, 1, 1, 1, -1, 0); }
  const total = rows.length / 8, lit = new Float32Array(total * 2).fill(1), set = {}, buffers = {};

  function setUp() {
    const program = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, PIXEL]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s); }
    gl.linkProgram(program); gl.useProgram(program);
    for (const [name, data, parts] of [["dots", new Float32Array(rows), [["home", 3], ["color", 3], ["city", 1], ["late", 1]]], ["lit", lit, [["lit", 2]]]]) {
      buffers[name] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffers[name]); gl.bufferData(gl.ARRAY_BUFFER, data, name === "lit" ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
      const wide = parts.reduce((n, p) => n + p[1], 0) * 4; let at = 0;
      for (const [part, n] of parts) { const where = gl.getAttribLocation(program, part); gl.enableVertexAttribArray(where); gl.vertexAttribPointer(where, n, gl.FLOAT, false, wide, at); at += n * 4; }
    }
    for (const u of ["time", "light", "rise", "dot", "hot", "turn", "size", "middle", "screen"]) set[u] = gl.getUniformLocation(program, u);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return gl.getProgramParameter(program, gl.LINK_STATUS);
  }
  if (!setUp()) return null;

  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let quality = 2, light = 1, rise = 0, hot = -1, turn = 0, aim = 0, over = false, clock = 0, last = 0, used = performance.now(), running = 0, slow = [], wide = 0, high = 0, size = 0, middle = [0, 0], shining = null; // the cities with a matching job, or null for all
  const still = () => calm.matches || !quality;

  function fit() {
    wide = canvas.clientWidth; high = canvas.clientHeight;
    if (!wide) return; // another page is open
    const sharp = Math.min(devicePixelRatio || 1, quality > 1 ? 1.75 : 1), tall = high - frame.firstElementChild.offsetHeight; // the words stand above the map
    canvas.width = Math.round(wide * sharp); canvas.height = Math.round(high * sharp);
    gl.viewport(0, 0, canvas.width, canvas.height);
    size = Math.min(wide / 1.42, tall / 1.8); middle = [wide / 2, high - tall / 2 - size * .145]; // the map reaches .71 up and 1 down from its middle
    const from = canvas.getBoundingClientRect(), box = halo.parentElement.getBoundingClientRect();
    Object.assign(halo.style, { width: `${2.8 * size}px`, height: `${3.3 * size}px`, left: `${from.left - box.left + middle[0] - 1.4 * size}px`, top: `${from.top - box.top + middle[1] - 1.65 * size}px` });
  }
  function draw() {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(set.screen, wide, high); gl.uniform2f(set.middle, ...middle);
    for (const [k, v] of Object.entries({ time: clock, light, rise, hot, turn, size, dot: Math.max(3, Math.min(size * .0265, 13)) * canvas.width / wide })) gl.uniform1f(set[k], v);
    gl.drawArrays(gl.POINTS, 0, total);
    halo.style.transform = `perspective(${3.4 * size}px) rotateX(${90 - TILT * 57.2958}deg) rotateZ(${-turn}rad)`; // the same view as in the shader
    halo.style.opacity = rise;
  }
  function tick(now) {
    running = 0;
    const gone = Math.min(now - last, 100), idle = now - used, busy = light < 1 || rise < 1 || idle < 1500;
    if (document.hidden || !canvas.clientWidth || idle > 30000) { last = 0; return; } // nobody is looking or moving: rest
    if (!busy && gone < 14) return wake(); // 60 pictures a second are enough, also on a faster screen
    if (last && busy) { // too slow for this device: fewer pixels first, then a still picture
      slow.push(now - last);
      if (slow.length === 40) { const usual = slow.sort((x, y) => x - y)[20]; slow = []; if (usual > 30) { quality--; fit(); } }
    }
    last = now;
    if (still()) { light = rise = 1; return draw(); }
    clock += gone / 1000 * Math.min(1, (30000 - idle) / 6000); // comes to rest softly
    light = Math.min(1, light + gone / 450); rise = Math.min(1, rise + gone / 2200);
    if (!over) turn += (aim + Math.sin(clock * .25) * .1 - turn) * Math.min(1, gone / 260);
    draw(); wake();
  }
  function wake() { if (!running) running = requestAnimationFrame(tick); }
  const move = () => { used = performance.now(); wake(); };

  function under(e) { // the city below the pointer
    const box = canvas.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top, c = Math.cos(turn), s = Math.sin(turn);
    let best = -1, close = 26;
    names.forEach((name, i) => {
      if (shining && !shining.has(name)) return;
      const [hx, hz] = CITY[name], tall = Math.floor(count[name] / base(room[name]) ** 2) * STEP, px = hx * c + hz * s, pz = hz * c - hx * s;
      const at = h => { const k = 3.4 / (3.4 - (h * Math.sin(TILT) + pz * Math.cos(TILT))); return [middle[0] + px * k * size, middle[1] - (h * Math.cos(TILT) - pz * Math.sin(TILT)) * k * size]; };
      const [fx, fy] = at(0), [tx, ty] = at(tall), t = Math.max(0, Math.min(1, (y - fy) / (ty - fy || 1))), far = Math.hypot(x - fx - (tx - fx) * t, y - fy - (ty - fy) * t) - Math.min(8, count[name] / 12);
      if (far < close) { close = far; best = i; }
    });
    return best;
  }
  const point = e => { hot = under(e); frame.classList.toggle("hit", hot >= 0); spot(names[hot], e.clientX, e.clientY); };
  addEventListener("pointermove", e => { if (e.pointerType !== "touch" && !over) aim = (e.clientX / innerWidth - .5) * .7; move(); }, { passive: true });
  frame.addEventListener("pointermove", point); frame.addEventListener("pointerdown", point);
  frame.addEventListener("pointerenter", e => { over = e.pointerType !== "touch"; }); // the map stands still while the pointer picks a city
  frame.addEventListener("pointerleave", () => { over = false; hot = -1; spot(); });
  frame.addEventListener("click", e => { hot = under(e); if (hot >= 0) { const name = names[hot]; hot = -1; spot(); pick(name); } });
  addEventListener("keydown", move); document.addEventListener("visibilitychange", move); calm.addEventListener("change", move);
  new ResizeObserver(() => { fit(); move(); }).observe(frame); // also when the front page opens again
  canvas.addEventListener("webglcontextlost", e => e.preventDefault()); canvas.addEventListener("webglcontextrestored", () => { setUp(); fit(); move(); });
  fit(); move();

  return function lightUp(chosen) { // a Set of jobs, or nothing for all
    shining = chosen && new Set(placed.filter(j => chosen.has(j)).map(cityOf));
    placed.forEach((j, i) => { lit[2 * i] += (lit[2 * i + 1] - lit[2 * i]) * light; lit[2 * i + 1] = !chosen || chosen.has(j) ? 1 : 0; });
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.lit); gl.bufferSubData(gl.ARRAY_BUFFER, 0, lit); light = 0; move();
  };
}
