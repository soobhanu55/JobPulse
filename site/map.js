/*! JobPulse, © 2026 Bhanu Prakash. All rights reserved. */
import { part } from "./earth.js";
import { STATES } from "./states.js";

// The map on the front page. Every bead is one open job and stands in its city, so cities become towers. They stand
// on a plate in the shape of Germany: three pictures that the browser turns with CSS. Borders: Natural Earth.
// The state below the pointer rises with its towers: the graphics chip draws it as a solid piece with a golden edge.
// Jobs that are remote or in a place we do not know are not on it. The graphics chip draws it.
const PLACES = `Berlin 52.52 13.4;Stuttgart 48.78 9.18;München 48.14 11.58;Hamburg 53.55 9.99;Sindelfingen 48.71 9;Frankfurt am Main 50.11 8.68;Braunschweig 52.27 10.52;Augsburg 48.37 10.9;Köln 50.94 6.96;Wolfsburg 52.42 10.79;Bremen 53.08 8.8;Düsseldorf 51.23 6.78;Hannover 52.37 9.73;Freiburg 47.99 7.85;Darmstadt 49.87 8.65;Münster 51.96 7.63;Karlsruhe 49.01 8.4;Dresden 51.05 13.74;Essen 51.46 7.01;Herzogenaurach 49.57 10.88;Aachen 50.78 6.08;Waldkirch 48.09 7.96;Regensburg 49.01 12.1;Dortmund 51.51 7.47;Böblingen 48.68 9.01;Klünenberg 53.72 9.6;Paderborn 51.72 8.75;Sulzbach-Rosenberg 49.5 11.74;Rastatt 48.86 8.2;Oberpfaffenhofen 48.08 11.28;Oberhausen 51.47 6.85;Ilmenau 50.69 10.91;Affalterbach 48.92 9.32;Bühl 48.7 8.14;Mannheim 49.49 8.47;Bielefeld 52.02 8.53;Bayreuth 49.95 11.58;Freising 48.4 11.75;Donaueschingen 47.95 8.5;Leipzig 51.34 12.37;Heidelberg 49.4 8.67;Nürnberg 49.45 11.08;Esslingen 48.74 9.31;Kiel 54.32 10.13;Wuppertal 51.26 7.15;Jena 50.93 11.59;Pfinztal 48.99 8.53;Metzingen 48.54 9.28;Ettlingen 48.94 8.41;Kassel 51.31 9.48;Bonn 50.73 7.1;Wiesbaden 50.08 8.24;Parsdorf 48.14 11.79;Mainz 50 8.27;Salzgitter 52.15 10.33;Chemnitz 50.83 12.92;Saarbrücken 49.24 7;Zeulenroda-Triebes 50.65 11.98;Schweinfurt 50.05 10.23;Würzburg 49.79 9.95;St. Ingbert 49.28 7.12;Halle 51.48 11.97;Trauen 52.92 10.17;Bochum 51.48 7.22;Stralsund 54.31 13.08;Erlangen 49.6 11;Hildesheim 52.15 9.95;Ludwigsburg 48.9 9.19;Neuburg an der Donau 48.73 11.19;Rostock 54.09 12.1;Wachtberg 50.63 7.11;Stade 53.6 9.48;Ulm 48.4 9.99;Cottbus 51.76 14.33;Heilbronn 49.14 9.22;Aichach 48.46 11.13;Gilching 48.11 11.29;Siegen 50.87 8.02;Efringen-Kirchen 47.65 7.57;Passau 48.57 13.43;Soltau 52.99 9.84;Straubing 48.88 12.57;Offenbach am Main 50.1 8.76;Warstein 51.45 8.35;Stockdorf 48.09 11.4;Reute 48.08 7.83;Sinsheim 49.25 8.88;Manching 48.72 11.5;Erfurt 50.98 11.03;Thüringen 50.9 11.03;Offenburg 48.47 7.94;Mönsheim 48.87 8.86;Potsdam 52.4 13.06;Erkrath 51.22 6.91;Trier 49.75 6.64;Remscheid 51.18 7.19;Ober-Ramstadt 49.83 8.75;Gräfelfing 48.12 11.43;Friedrichshafen 47.65 9.48;Ludwigshafen 49.48 8.44;Lübeck 53.87 10.69;Esslingen am Neckar 48.74 9.31;St. Georgen im Schwarzwald 48.12 8.33;Garching 48.25 11.65;Holzminden 51.83 9.45;Neubrandenburg 53.56 13.26;Utting 48.03 11.09;Oldenburg 53.14 8.21;Lampoldshausen 49.26 9.38;Mülheim an der Ruhr 51.43 6.88;Mülheim 51.43 6.88;Moers 51.45 6.63;Immenstaad am Bodensee 47.67 9.37;Leverkusen 51.05 7;Duisburg 51.43 6.76;Ratingen 51.3 6.85;Denzlingen 48.07 7.88;Mücke 50.62 9.03;Fulda 50.55 9.68;Kitzingen 49.74 10.16;Schkopau 51.39 11.97;Duderstadt 51.51 10.26;Freistatt 52.62 8.65;Konstanz 47.66 9.18;Rhauderfehn 53.13 7.57;Bad Kreuznach 49.84 7.87;Donauwörth 48.72 10.78;Taufkirchen 48.05 11.62;Kabelsketal 51.46 12.13;Pulsnitz 51.18 14.01;Kempten 47.73 10.32;Lauf an der Pegnitz 49.51 11.28;Kaiserslautern 49.44 7.77;Stockelsdorf 53.89 10.65;Dachau 48.26 11.43;Osnabrück 52.28 8.05;Neuss 51.2 6.69;Schorndorf 48.8 9.53;Neunkirchen 49.34 7.18;Tübingen 48.52 9.06;Germersheim 49.22 8.37;Isny im Allgäu 47.69 10.04;Ingolstadt 48.76 11.42;Gummersbach 51.03 7.56;Fürstenwalde 52.36 14.06;Solingen 51.17 7.08;Fellbach 48.81 9.28;Lemgo 52.03 8.9;Goslar 51.91 10.43;Quickborn 53.73 9.9;Rendsburg 54.3 9.66;Radolfzell 47.74 8.97;Gaimersheim 48.81 11.37;Kornwestheim 48.86 9.18;Bad Vilbel 50.18 8.74;Dorsten 51.66 6.97;Glinde 53.54 10.2;Cochstedt 51.88 11.41;Hamm 51.68 7.82;Erding 48.31 11.91;Herne 51.54 7.22;Worms 49.63 8.36;Eschwege 51.18 10.05;Hürth 50.87 6.87;Hagen 51.36 7.47;Rheinbach 50.63 6.95;Halberstadt 51.9 11.05;Delmenhorst 53.05 8.63;Coesfeld 51.94 7.17;Albstadt 48.21 9.02;Zittau 50.9 14.81;Bocholt 51.84 6.62;Bitterfeld-Wolfen 51.65 12.29;Bamberg 49.89 10.89;Wetzlar 50.56 8.5;Villingen-Schwenningen 48.06 8.49;Schwerin 53.63 11.41;Starnberg 48 11.34;Flensburg 54.78 9.44;Magdeburg 52.12 11.63;Koblenz 50.36 7.59;Aschaffenburg 49.97 9.15;Göttingen 51.54 9.93;Memmingen 47.98 10.18;Fürth 49.48 10.99;Ansbach 49.3 10.57;Celle 52.62 10.08;Bautzen 51.18 14.42;Lüneburg 53.25 10.41;Cuxhaven 53.86 8.69;Bremerhaven 53.55 8.58;Krefeld 51.33 6.56;Mönchengladbach 51.19 6.44;Lingen 52.52 7.32;Jülich 50.92 6.36;Walldorf 49.31 8.64;Güstrow 53.79 12.18;Sassnitz 54.52 13.64;Anklam 53.86 13.69;Burghausen 48.17 12.83;Cham 49.22 12.66;Singen 47.76 8.84;Landau 49.2 8.12;Bruchsal 49.12 8.6;Arnsberg 51.4 8.06;Lüdenscheid 51.22 7.63;Wesel 51.66 6.62;Gifhorn 52.48 10.55;Hennigsdorf 52.64 13.2;Arnstadt 50.83 10.95;Wolfenbüttel 52.16 10.54;Neckarsulm 49.19 9.22;Leonberg 48.8 9.01;Gerlingen 48.8 9.06;Schönefeld 52.39 13.5;Spandau 52.54 13.2;Adlershof 52.44 13.55;Leuna 51.32 12.02;Gersthofen 48.42 10.87;Ismaning 48.23 11.67;Eschborn 50.14 8.57;Neu-Isenburg 50.05 8.69;Filderstadt 48.66 9.22;Ostfildern 48.72 9.26;Titisee-Neustadt 47.91 8.21;Forchheim 49.72 11.06;Cloppenburg 52.85 8.04;Torgelow 53.63 14.01;Sömmerda 51.16 11.12;Lübbenau 51.87 13.97;Ludwigsfelde 52.3 13.26;Königs Wusterhausen 52.3 13.63;Velbert 51.34 7.04;Hilden 51.17 6.93;Dormagen 51.1 6.84;Neu-Ulm 48.39 10.01;Gelsenkirchen 51.52 7.1;Bietigheim-Bissingen 48.96 9.13;Penzberg 47.75 11.38;Leiwen 49.82 6.88;Bad Kissingen 50.2 10.08;Hellenthal 50.49 6.44;Langenfeld 51.11 6.95;Overath 50.93 7.28;Reinbek 53.51 10.25;Bad Sachsa 51.6 10.55;Sundern 51.33 8;Bad Urach 48.49 9.4;Bad Segeberg 53.94 10.31;Quakenbrück 52.68 7.95;Kerpen 50.87 6.7;Nordhausen 51.5 10.79;Unna 51.54 7.69;Weinheim 49.55 8.67;Norderstedt 53.71 10;Zwickau 50.72 12.49;Bispingen 53.08 10;Teningen 48.13 7.81;Marburg 50.81 8.77;Herzogenrath 50.87 6.1;Landau an der Isar 48.67 12.69;Ingelheim am Rhein 49.97 8.06;Pulheim 51 6.81;Viernheim 49.54 8.58;Holzgerlingen 48.64 9.01;Weil am Rhein 47.59 7.61;Alzey 49.75 8.12;Euskirchen 50.66 6.79;Limburg an der Lahn 50.38 8.06;Füssen 47.57 10.7;Schwetzingen 49.38 8.57;Neuwied 50.43 7.46;Steinfurt 52.15 7.34;Siegburg 50.8 7.21;Ludwigshafen am Rhein 49.48 8.44;Reutlingen 48.49 9.21;Bad Hersfeld 50.87 9.71;Königsbrunn 48.27 10.89;Kempen 51.36 6.42;Ravensburg 47.78 9.61;Bad Säckingen 47.55 7.95;Bad Nauheim 50.37 8.74;Rosenheim 47.86 12.13;Landshut 48.54 12.15;Gießen 50.58 8.68;Hanau 50.13 8.92;Bergisch Gladbach 50.99 7.13;Recklinghausen 51.61 7.2;Bottrop 51.52 6.93;Wilhelmshaven 53.53 8.11;Emden 53.37 7.21;Gera 50.88 12.08;Weimar 50.98 11.33;Görlitz 51.15 14.99;Plauen 50.5 12.14;Greifswald 54.09 13.38;Wismar 53.89 11.46;Neumünster 54.07 9.98;Hameln 52.1 9.36;Peine 52.32 10.23;Minden 52.29 8.92;Gütersloh 51.91 8.38;Detmold 51.94 8.88;Herford 52.11 8.67;Düren 50.8 6.48;Aalen 48.84 10.09;Göppingen 48.7 9.65;Schwäbisch Gmünd 48.8 9.8;Coburg 50.26 10.96;Amberg 49.44 11.86`;
export const FAMILY = { it: "tech", data: "tech", eng: "make", arch: "make", env: "make", sci: "care", health: "care", fin: "firm", biz: "firm", adm: "firm", law: "firm", hr: "firm", log: "firm", mkt: "idea", media: "idea", des: "idea" };
export const familyOf = job => FAMILY[job.a[0]] ?? "folk";

const flat = (lat, lon) => [(lon - 10.45) * .157, (51.15 - lat) * .25]; // about the true shape of the country, two units high
const CITY = Object.fromEntries(PLACES.split(";").map(p => { const [, name, lat, lon] = p.match(/^(.+) (\S+) (\S+)$/); return [name, flat(+lat, +lon)]; }));

export const PLACE_NAMES = Object.keys(CITY);

const LANDS = Object.values(STATES).map(line => line.split(",").map(p => { const [x, y] = p.split(" "); return [x * .017 - .85, y * .022 - 1.1]; }));
const inside = (line, x, z) => line.reduce((is, [ax, az], i) => { const [bx, bz] = line.at(i - 1); return az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax ? !is : is; }, false);
const landAt = (x, z) => LANDS.findIndex(line => inside(line, x, z));
const near = ([x, z]) => LANDS.map((line, i) => [Math.min(...line.map(p => Math.hypot(p[0] - x, p[1] - z))), i]).sort((a, b) => a[0] - b[0])[0][1]; // for a harbour just outside our simple border
const LAND = Object.fromEntries(Object.entries(CITY).map(([name, at]) => { const i = landAt(...at); return [name, i < 0 ? near(at) : i]; }));
const ENGLISH = { Bayern: "Bavaria", Hessen: "Hesse", Niedersachsen: "Lower Saxony", "Nordrhein-Westfalen": "North Rhine-Westphalia", "Rheinland-Pfalz": "Rhineland-Palatinate", Sachsen: "Saxony", "Sachsen-Anhalt": "Saxony-Anhalt", "Thüringen": "Thuringia" };
const STATE = Object.keys(STATES).map(name => ENGLISH[name] ?? name);
export const STATE_NAMES = [...STATE].sort((a, b) => a.localeCompare(b, "de"));
export const isIn = (place, job) => job.ci.some(c => c === place || STATE[LAND[c]] === place); // place: a city or a state
const DIVE = 2000, PEAK = .12, SLOPE = .05, EDGE = .006; // the way into a state in milliseconds, how high a state rises, how much smaller it gets on the way up, and its golden edge

const VIEW = `
uniform vec2 middle, screen; uniform float turn, tilt, size;
vec3 view(vec3 p) { // where a point of the map is on the screen, and how near
  float x = p.x * cos(turn) + p.z * sin(turn), z = p.z * cos(turn) - p.x * sin(turn);
  float y = p.y * cos(tilt) - z * sin(tilt), depth = p.y * sin(tilt) + z * cos(tilt), k = 3.4 / (3.4 - depth);
  vec2 at = middle + vec2(x, -y) * k * size;
  gl_Position = vec4(at.x / screen.x * 2. - 1., 1. - at.y / screen.y * 2., -depth * .1, 1.);
  return vec3(at, k);
}`;
const VERTEX = `${VIEW}
attribute vec3 home, color; attribute vec2 lit; attribute float city, late, land;
uniform float time, light, rise, dot, hot; uniform vec2 only; uniform float lift[16];
varying vec4 paint;
void main() {
  float up = clamp(rise * 1.7 - late * .7, 0., 1.), on = mix(lit.x, lit.y, light), near = hot >= 0. && abs(city - hot) < .5 ? 1. : 0.;
  vec3 p = vec3(home.x, home.y * up + (1. - up) * (1. - up) * .9, home.z);
  p.y += lift[int(land + .5)];
  p.y += near * .03 * (1. + sin(time * 6. - p.y * 30.));
  float k = view(p).z;
  gl_PointSize = dot * k * mix(.6, 1.15, on) * (1. + near * .35);
  paint = vec4(mix(vec3(.3, .31, .36), color, max(on, near)), mix(.55, 1., max(on, near)) * (abs(land - only.x) < .5 ? 1. : 1. - only.y));
}`;
const PIXEL = `precision mediump float; varying vec4 paint;
void main() { // a bead with light from the upper left
  vec2 d = gl_PointCoord * 2. - 1.; float r = dot(d, d); if (r > 1. || paint.a < .01) discard;
  vec3 n = vec3(d.x, -d.y, sqrt(1. - r)); float sun = max(dot(n, vec3(-.42, .6, .68)), 0.);
  gl_FragColor = vec4(paint.rgb * (.42 + .72 * sun) + pow(sun, 22.) * .5 * paint.a, 1.) * (paint.a * smoothstep(1., .78, r));
}`;
const SOLID = `${VIEW}
attribute vec4 at; attribute float shade; uniform vec2 heart; uniform float up, slope; varying vec3 look; // at: x, z, height 0 or 1, and 0 side, 1 top, 2 edge
void main() { view(vec3(heart + (at.xy - heart) * (1. - slope * at.z), up * at.z + at.w * .0004).xzy); look = vec3(at.zw, shade); }`;
const GOLD = `precision mediump float; varying vec3 look; uniform float clear;
void main() {
  vec3 side = mix(vec3(.16, .1, .02), vec3(.74, .52, .16), look.x * look.x) * (.62 + .38 * look.z);
  gl_FragColor = vec4(look.y < .5 ? side : look.y < 1.5 ? mix(vec3(.15, .15, .185), vec3(.215, .215, .27), look.z) : vec3(.95, .69, .24), 1.) * clear;
}`;

// Every state as triangles: for each piece of its border a side, a part of the top and a part of the edge.
const SHAPES = (() => {
  const data = [], parts = LANDS.map(line => {
    const at = line.at(0) + "" === line.at(-1) + "" ? line.slice(1) : line, n = at.length, go = (a, b) => `${a}>${b}`, ways = new Set(at.map((p, i) => go(at.at(i - 1), p))), real = i => !ways.has(go(at[i], at.at(i - 1))); // a cut to a hole goes there and back: no side
    const round = Math.sign(at.reduce((sum, [x, z], i) => sum + at.at(i - 1)[0] * z - x * at.at(i - 1)[1], 0)), normal = i => { const [[a, b], [c, d]] = [at.at(i - 1), at[i]], l = Math.hypot(c - a, d - b) || 1; return [(b - d) / l * round, (c - a) / l * round]; }; // inwards
    const inner = at.map(([x, z], i) => { const [a, b] = normal(i), [c, d] = normal((i + 1) % n), far = EDGE / Math.max(.5, 1 + a * c + b * d); return [x + (a + c) * far, z + (b + d) * far]; });
    const side = [], top = [], edge = [], xs = at.map(p => p[0]), zs = at.map(p => p[1]), low = Math.min(...zs), high = Math.max(...zs), glow = p => (high - p[1]) / (high - low);
    at.forEach((p, i) => {
      const q = at.at(i - 1), [nx, nz] = normal(i), sun = .5 + .5 * (nx * .8 - nz * .6);
      top.push([...at[0], 1, 1, glow(at[0])], [...q, 1, 1, glow(q)], [...p, 1, 1, glow(p)]);
      if (!real(i)) return;
      for (const [v, h] of [[q, 0], [p, 0], [p, 1], [q, 0], [p, 1], [q, 1]]) side.push([...v, h, 0, sun]);
      for (const v of [q, p, inner[i], q, inner[i], inner.at(i - 1)]) edge.push([...v, 1, 2, 1]);
    });
    const first = data.length; data.push(...side, ...top, ...edge);
    return { heart: [(Math.min(...xs) + Math.max(...xs)) / 2, (low + high) / 2], wide: Math.max(...xs) - Math.min(...xs), high: high - low, side: [first, side.length], top: [first + side.length, top.length], edge: [first + side.length + top.length, edge.length] };
  });
  return { data: new Float32Array(data.flat()), parts };
})();

const TILT = 1, STEP = .021, base = n => n < 6 ? 1 : n < 40 ? 2 : n < 120 ? 3 : 4; // a tower is a few dots wide, so a big city becomes a skyscraper and not a needle

// Draws on the canvas inside the frame, below its caption. Returns null when the browser cannot draw it fast; the page works without it.
export function drawMap(canvas, frame, jobs, { spot, pick, ground }) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, stencil: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  if (!gl) return null;

  const names = [], count = {}, room = {}, rows = [], cityOf = j => j.ci.find(x => x in CITY), placed = jobs.filter(cityOf);
  for (const j of placed) room[cityOf(j)] = (room[cityOf(j)] ?? 0) + 1;
  const css = getComputedStyle(document.documentElement), tint = Object.fromEntries(["tech", "make", "care", "firm", "idea", "folk"].map(f => { const h = parseInt(css.getPropertyValue(`--${f}`).trim().slice(1), 16); return [f, [h >> 16 & 255, h >> 8 & 255, h & 255].map(v => v / 255)]; }));
  for (const j of placed) {
    const c = cityOf(j), n = count[c] = (count[c] ?? -1) + 1, wide = base(room[c]), at = n % (wide * wide), row = Math.floor(n / (wide * wide));
    if (!n) names.push(c);
    rows.push(CITY[c][0] + (at % wide - (wide - 1) / 2) * STEP, .02 + row * STEP, CITY[c][1] + (Math.floor(at / wide) - (wide - 1) / 2) * STEP, ...tint[familyOf(j)], names.indexOf(c), n * .618 % 1, LAND[c]);
  }
  const total = rows.length / 9, lit = new Float32Array(total * 2).fill(1), programs = {};

  function program(name, vertex, pixel, inputs) { // inputs: [data, size of one point, its parts]
    const made = gl.createProgram(), set = {};
    for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, pixel]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(made, s); }
    gl.linkProgram(made);
    for (let i = gl.getProgramParameter(made, gl.ACTIVE_UNIFORMS) ?? 0; i--;) { const u = gl.getActiveUniform(made, i).name.replace("[0]", ""); set[u] = gl.getUniformLocation(made, u); }
    const feeds = inputs.map(([data, parts]) => { const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data, data === lit ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); return { buffer, parts: parts.map(([part, n]) => [gl.getAttribLocation(made, part), n]), wide: parts.reduce((n, p) => n + p[1], 0) * 4 }; });
    programs[name] = { set, feeds, use() {
      gl.useProgram(made);
      for (const { buffer, parts, wide } of feeds) { gl.bindBuffer(gl.ARRAY_BUFFER, buffer); let at = 0; for (const [where, n] of parts) { gl.enableVertexAttribArray(where); gl.vertexAttribPointer(where, n, gl.FLOAT, false, wide, at); at += n * 4; } }
      gl.uniform2f(set.screen, wide, high); gl.uniform2f(set.middle, middle[0] + shift[0], middle[1] + shift[1]);
      for (const [k, v] of Object.entries({ turn, tilt, size: size * zoom })) gl.uniform1f(set[k], v);
      return set;
    } };
    return gl.getProgramParameter(made, gl.LINK_STATUS);
  }
  function setUp() {
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return program("dots", VERTEX, PIXEL, [[new Float32Array(rows), [["home", 3], ["color", 3], ["city", 1], ["late", 1], ["land", 1]]], [lit, [["lit", 2]]]]) && program("solid", SOLID, GOLD, [[SHAPES.data, [["at", 4], ["shade", 1]]]]);
  }
  if (!setUp()) return null;

  let tilt = TILT, zoom = 1, shift = [0, 0], only = [-1, 0], stop = null; // only for the way into a state: only is that state and how far the others are gone
  let quality = 2, light = 1, rise = 0, hot = -1, turn = 0, aim = 0, over = false, clock = 0, last = 0, used = performance.now(), running = 0, slow = [], wide = 0, high = 0, size = 0, middle = [0, 0], shining = null, up = -1, seen = null; // up: the state below the pointer; seen: where we last looked for a city; shining: the cities with a matching job, or null for all
  const lift = LANDS.map(() => 0);
  function raise(i, to, by) { // by: 0 to 1 of the way to the target
    if (lift[i] === to) return;
    lift[i] = Math.abs(to - lift[i]) < .0005 ? to : lift[i] + (to - lift[i]) * by;
  }

  function fit() {
    wide = canvas.clientWidth; high = canvas.clientHeight;
    if (!wide) return; // another page is open
    const sharp = Math.min(devicePixelRatio || 1, quality > 1 ? 1.75 : 1), tall = high - frame.firstElementChild.offsetHeight; // the words stand above the map
    canvas.width = Math.round(wide * sharp); canvas.height = Math.round(high * sharp);
    gl.viewport(0, 0, canvas.width, canvas.height);
    size = Math.min(wide / 1.42, tall / 1.8); middle = [wide / 2, high - tall / 2 - size * .145]; // the map reaches .71 up and 1 down from its middle
    const from = canvas.getBoundingClientRect(), box = ground.parentElement.getBoundingClientRect();
    Object.assign(ground.style, { left: `${from.left - box.left + middle[0]}px`, top: `${from.top - box.top + middle[1]}px`, fontSize: `${size}px` }); // in the ground 1em is one unit of the map
  }
  function drawStates() {
    const { set, use } = programs.solid, some = part => gl.drawArrays(gl.TRIANGLES, ...part);
    use();
    lift.forEach((up, i) => {
      if (!up) return;
      const { heart, side, top, edge } = SHAPES.parts[i];
      gl.uniform2f(set.heart, ...heart); gl.uniform1f(set.up, up); gl.uniform1f(set.slope, SLOPE * up / PEAK); gl.uniform1f(set.clear, Math.min(1, up / .02));
      some(side);
      gl.enable(gl.STENCIL_TEST); gl.colorMask(false, false, false, false); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); // the triangles of the top overlap: count them, odd is inside
      gl.stencilFunc(gl.ALWAYS, 0, 1); gl.stencilOp(gl.INVERT, gl.INVERT, gl.INVERT); some(top);
      gl.colorMask(true, true, true, true); gl.depthMask(true); gl.enable(gl.DEPTH_TEST);
      gl.stencilFunc(gl.EQUAL, 1, 1); gl.stencilOp(gl.ZERO, gl.ZERO, gl.ZERO); some(top); gl.disable(gl.STENCIL_TEST);
      some(edge);
    });
  }
  function draw() {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    if (lift.some(Boolean)) drawStates();
    const set = programs.dots.use();
    for (const [k, v] of Object.entries({ time: clock, light, rise, hot, dot: Math.max(3, Math.min(size * .0265, 13)) * zoom * canvas.width / wide })) gl.uniform1f(set[k], v);
    gl.uniform2f(set.only, ...only); gl.uniform1fv(set.lift, lift); gl.drawArrays(gl.POINTS, 0, total);
    ground.style.transform = `translate(${shift[0]}px, ${shift[1]}px) scale(${zoom}) perspective(${3.4 * size}px) rotateX(${90 - tilt * 57.2958}deg) rotateZ(${-turn}rad)`; // the same view as in the shader
    ground.style.opacity = Math.min(1, rise * 2);
  }
  function tick(now) {
    running = 0;
    if (stop) return;
    const gone = Math.min(now - last, 100), idle = now - used, busy = light < 1 || rise < 1 || idle < 1500;
    if (document.hidden || !canvas.clientWidth || idle > 30000) { last = 0; return; } // nobody is looking or moving: rest
    if (!busy && gone < 14) return wake(); // 60 pictures a second are enough, also on a faster screen
    if (last && busy) { // too slow for this device: fewer pixels first, then a still picture
      slow.push(now - last);
      if (slow.length === 40) { const usual = slow.sort((x, y) => x - y)[20]; slow = []; if (usual > 30) { quality--; fit(); } }
    }
    last = now;
    lift.forEach((_, i) => raise(i, i === up ? PEAK : 0, quality ? Math.min(1, gone / 110) : 1));
    if (!quality) { light = rise = 1; return draw(); }
    clock += gone / 1000 * Math.min(1, (30000 - idle) / 6000); // comes to rest softly
    light = Math.min(1, light + gone / 450); rise = Math.min(1, rise + gone / 2200);
    if (!over) turn += (aim + Math.sin(clock * .25) * .1 - turn) * Math.min(1, gone / 260);
    draw(); wake();
  }
  function wake() { if (!running) running = requestAnimationFrame(tick); }
  const move = () => { used = performance.now(); wake(); };

  function under(e) { // the city below the pointer, and its state or the state of the land there
    const box = canvas.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top, c = Math.cos(turn), s = Math.sin(turn);
    let best = -1, close = e.pointerType === "touch" ? 14 : 26; // on a phone the cities stand close, and a state must have room too
    names.forEach((name, i) => {
      if (shining && !shining.has(name)) return;
      const [hx, hz] = CITY[name], tall = Math.floor(count[name] / base(room[name]) ** 2) * STEP, px = hx * c + hz * s, pz = hz * c - hx * s;
      const at = h => { const k = 3.4 / (3.4 - (h * Math.sin(TILT) + pz * Math.cos(TILT))); return [middle[0] + px * k * size, middle[1] - (h * Math.cos(TILT) - pz * Math.sin(TILT)) * k * size]; };
      const foot = lift[LAND[name]], [fx, fy] = at(foot), [tx, ty] = at(foot + tall), t = Math.max(0, Math.min(1, (y - fy) / (ty - fy || 1))), far = Math.hypot(x - fx - (tx - fx) * t, y - fy - (ty - fy) * t) - Math.min(8, count[name] / 12);
      if (far < close) { close = far; best = i; }
    });
    const down = (y - middle[1]) / size, z = 3.4 * down / (3.4 * Math.sin(TILT) + down * Math.cos(TILT)), across = (x - middle[0]) / size * (3.4 - z * Math.cos(TILT)) / 3.4; // back from the screen to the ground
    return [best, best < 0 ? landAt(across * c - z * s, z * c + across * s) : LAND[names[best]]];
  }
  const hasJobs = land => names.some(name => LAND[name] === land && (!shining || shining.has(name)));
  const point = e => { // a rising tower leaves the pointer, but the city stays chosen until the pointer really moves
    if (over && seen && Math.hypot(e.clientX - seen.clientX, e.clientY - seen.clientY) < 4) return;
    seen = e; [hot, up] = under(e); frame.classList.toggle("hit", hot >= 0 || hasJobs(up)); const city = names[hot];
    spot(city ?? STATE[up], e.clientX, e.clientY);
  };
  let rest = 0; // after a tap the state and its name stay for a moment
  const clear = () => { clearTimeout(rest); over = false; seen = null; hot = up = -1; spot(); move(); };
  addEventListener("pointermove", e => { if (e.pointerType !== "touch" && !over) aim = (e.clientX / innerWidth - .5) * .7; move(); }, { passive: true });
  frame.addEventListener("pointermove", point); frame.addEventListener("pointerdown", e => { clearTimeout(rest); point(e); });
  frame.addEventListener("pointerenter", e => { over = e.pointerType !== "touch"; }); // the map stands still while the pointer picks a city
  frame.addEventListener("pointerleave", e => { if (e.pointerType === "touch") rest = setTimeout(clear, 3000); else clear(); });
  frame.addEventListener("click", () => { if (hot >= 0 || hasJobs(up)) { const city = names[hot], land = up; clearTimeout(rest); pick(city ?? STATE[land], () => dive(land, city)); } });
  addEventListener("keydown", move); document.addEventListener("visibilitychange", move);
  new ResizeObserver(() => { fit(); move(); }).observe(frame); // also when the front page opens again
  canvas.addEventListener("webglcontextlost", e => e.preventDefault()); canvas.addEventListener("webglcontextrestored", () => { setUp(); fit(); move(); });
  fit(); move();

  // The way into a state: it rises, comes towards us until it is the whole screen, and we go in, over the chosen city.
  function dive(land, city) {
    if (stop || document.hidden) return Promise.resolve();
    const box = canvas.getBoundingClientRect(), { heart: [x, z], wide: across, high: down } = SHAPES.parts[land], plates = [...ground.children], ease = (a, b, t) => a + (b - a) * t, goal = CITY[city] ?? [x, z];
    document.body.classList.add("flying", "diving");
    wide = innerWidth; high = innerHeight; middle = [middle[0] + box.left, middle[1] + box.top];
    const sharp = Math.min(devicePixelRatio || 1, Math.sqrt(2.2e6 / (wide * high))), whole = Math.min(8, .8 * Math.min(wide / across, high / down) / size), inside = Math.max(whole * 3.2, 5), first = [turn, lift[land]];
    canvas.width = Math.round(wide * sharp); canvas.height = Math.round(high * sharp); gl.viewport(0, 0, canvas.width, canvas.height);
    Object.assign(ground.style, { left: `${middle[0]}px`, top: `${middle[1]}px` });
    only = [land, 0]; light = rise = 1; hot = names.indexOf(city);
    const spotOn = (px, pz) => { // where this place of the state is, measured from the middle of the map
      const c = Math.cos(turn), s = Math.sin(turn), h = lift[land], back = pz * c - px * s, k = 3.4 / (3.4 - h * Math.sin(tilt) - back * Math.cos(tilt)) * size * zoom;
      return [(px * c + pz * s) * k, (back * Math.sin(tilt) - h * Math.cos(tilt)) * k];
    };
    const from = spotOn(x, z);
    function show(t) {
      const near = part(.1, .62, t), into = part(.5, 1.25, t) / part(.5, 1.25, 1), go = part(.05, .5, t), to = part(.5, .85, t);
      turn = first[0] * (1 - near); tilt = ease(TILT, 1.3, near); zoom = whole ** near * (inside / whole) ** into; only[1] = part(.05, .4, t);
      lift.forEach((_, i) => raise(i, i === land ? ease(first[1], PEAK * 1.7, part(0, .35, t)) : 0, 1));
      const at = spotOn(ease(x, goal[0], to), ease(z, goal[1], to));
      shift = [ease(from[0], wide / 2 - middle[0], go) - at[0], ease(from[1], high / 2 - middle[1], go) - at[1]];
      plates.forEach((img, i) => { img.style.opacity = i && i < 6 ? 1 - part(.05, .14, t) : 1 - only[1]; }); // the golden side first, or it would shine through
      draw(); canvas.style.opacity = ground.parentElement.style.opacity = 1 - part(.84, 1, t);
    }
    return new Promise(done => {
      let t = 0, before = 0;
      stop = () => {
        stop = null; tilt = TILT; zoom = 1; shift = [0, 0]; only = [-1, 0];
        canvas.style.opacity = ground.parentElement.style.opacity = ""; plates.forEach(img => { img.style.opacity = ""; });
        document.body.classList.remove("flying", "diving"); clear(); LANDS.forEach((_, i) => raise(i, 0, 1)); fit(); done();
      };
      requestAnimationFrame(function step(now) {
        if (!stop) return;
        t += Math.min(now - (before || now), 80) / DIVE; before = now; // a device that stops for a moment does not miss the way
        if (t >= 1) return stop();
        show(t); requestAnimationFrame(step);
      });
    });
  }
  lightUp.stop = () => stop?.();

  lightUp.place = () => { // for the flight to the next page
    clear();
    const box = canvas.getBoundingClientRect();
    return quality && box.width ? { x: box.left + middle[0], y: box.top + middle[1] + size * .1, size } : null;
  };
  return lightUp;

  function lightUp(chosen) { // a Set of jobs, or nothing for all
    shining = chosen && new Set(placed.filter(j => chosen.has(j)).map(cityOf));
    placed.forEach((j, i) => { lit[2 * i] += (lit[2 * i + 1] - lit[2 * i]) * light; lit[2 * i + 1] = !chosen || chosen.has(j) ? 1 : 0; });
    gl.bindBuffer(gl.ARRAY_BUFFER, programs.dots.feeds[1].buffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, lit); light = 0; move();
  }
}
