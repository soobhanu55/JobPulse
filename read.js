// Small helpers to ask websites politely and to turn their answers into clean text.
import { readFile } from "node:fs/promises";
import { norm, readAd } from "./site/match.js";
import { cvWords } from "./site/words.js";

export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const readJson = async (path, empty) => JSON.parse(await readFile(path, "utf8").catch(() => JSON.stringify(empty)));

export async function get(url, tries = 4) {
  for (let i = 1; ; i++) {
    const r = await fetch(url, { headers: { "User-Agent": "JobPulse (free student project)" }, signal: AbortSignal.timeout(30_000) }).catch(() => null);
    if (r?.ok) return r;
    if (r?.status === 403) throw new Error(`${new URL(url).host} does not want more requests now`);
    if (r?.status === 404 || i === tries) throw new Error(`${r?.status ?? "no answer"} for ${url}`);
    await sleep(1000 * Math.min(90, +r?.headers.get("retry-after") || 20 * i)); // 429 means: slow down
  }
}

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const strip = html => html.replace(/<\/(p|li|h\d|div|ul)>|<br[^>]*>/gi, ".\n").replace(/<[^>]*>/g, " ");
const decode = text => text.replace(/&(#x?[\da-f]+|\w+);/gi, (all, e) => e[0] !== "#" ? ENTITIES[e.toLowerCase()] ?? all
  : String.fromCodePoint(Math.min(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1), 0x10ffff) || 32));
export const plain = html => decode(strip(decode(strip(html)))); // some ads arrive escaped twice
export const line = html => plain(html).replace(/\s+/g, " ").trim();

const CITIES = { munich: "München", cologne: "Köln", dusseldorf: "Düsseldorf", nuremberg: "Nürnberg", frankfurt: "Frankfurt am Main", ffm: "Frankfurt am Main", berlijn: "Berlin", hanover: "Hannover" };
const BIG = ["Berlin", "Hamburg", "München", "Köln", "Stuttgart", "Düsseldorf", "Leipzig", "Dortmund", "Bremen", "Dresden", "Hannover", "Nürnberg", "Duisburg", "Bochum", "Wuppertal", "Bielefeld", "Bonn", "Mannheim", "Karlsruhe", "Augsburg", "Wiesbaden", "Braunschweig", "Chemnitz", "Kiel", "Aachen", "Magdeburg", "Freiburg", "Erfurt", "Mainz", "Rostock", "Kassel", "Potsdam", "Saarbrücken", "Heidelberg", "Darmstadt", "Regensburg"];
for (const c of BIG) CITIES[norm(c)] = c;
const IN_BIG = new RegExp(`(?<!\\b(?:b\\.|bei|near) |\\w)(${Object.keys(CITIES).join("|")})(?!\\w)`);
export function tidyCity(place, remote) {
  const parts = place.split(/[,;|/]| - | oder | or /).map(p => p.replace(/\(.*?\)/g, "").replace(/\s+\S*(str\.|stra(ss|ß)e).*$/i, "").replace(/[^\p{L}\p{M} .-]/gu, "").replace(/\b(hub|office|hybrid|hq|remote|job|headquarters?|zentrale)\b/gi, "").trim()).filter(Boolean);
  const big = norm(parts[0] ?? "").match(IN_BIG)?.[1], first = parts[0]; // "Berlin-Mitte" and "Office Berlin" are Berlin
  return CITIES[big] ?? (first?.length > 2 && !/^(germany|deutschland|home ?office|home|smartoffice|(ganz |in ganz )?deutschland|(bundes|deutschland)weit|standortunabhängig)$/i.test(first) ? first : remote ? "Remote" : "Germany");
}

export const job = (title, company, city, url, date, remote, text, types, tags) =>
  ({ t: line(title), co: line(company), ci: [city], u: url, d: date, r: remote, ...readAd(line(title), plain(text), types, tags), w: cvWords(line(title), plain(text)) });

export const ABROAD = /wien\b|vienna|austria|oesterreich|\bgraz\b|\blinz\b|salzburg|innsbruck|klagenfurt|villach|\bwels\b|steyr|dornbirn|bregenz|\bfeldkirch\b|st\. poelten|sankt poelten|kaernten|\btirol\b|steiermark|vorarlberg|zuerich|zurich|schweiz|switzerland|\bbern\b|\bbasel\b|luzern|bottighofen|henggart|eglisau|obertrum|\bchur\b|\bgenf|geneva|london|paris\b|\blyon\b|brussels|belgium|amsterdam|rotterdam|eindhoven|\bdelft\b|utrecht|hoofddorp|netherlands|madrid|barcelona|valencia|malaga|almeria|spain|lisbon|\bporto\b|milan\b|\brom[ae]\b|italy|dublin|new york|\busa\b|canada|toronto|mexico|stockholm|copenhagen|denmark|\boslo\b|helsinki|warsaw|krakow|wroclaw|poland|prague|\bbrno\b|athens|budapest|bucharest|sofia\b|belgrade|zagreb|tallinn|vilnius|\briga\b|istanbul|\bindia\b|bangalore|singapore|thailand|chiang mai|bangkok|china|shanghai|tokyo|dubai|^(at|nl|ch|us|uk|fr|es|it)$/;
export const GERMANY = /germany|\bgerman\b|deutschland|berlin|muenchen|munich|hamburg|koeln|cologne|frankfurt|stuttgart|duesseldorf|dusseldorf|leipzig|dresden|heidelberg|karlsruhe|freiburg|potsdam|nuernberg|darmstadt|ingolstadt|gilching|ottobrunn|\bessen\b|bremen|hannover|hanover|dortmund|bochum|bielefeld|\bbonn\b|mannheim|augsburg|braunschweig|wolfsburg|chemnitz|\bkiel\b|aachen|magdeburg|erfurt|\bmainz\b|rostock|\bkassel\b|regensburg|wuerzburg|erlangen|heilbronn|\bulm\b|donaueschingen|waldkirch|stockdorf|\butting|schierling|herzogenaurach|friedrichshafen|schweinfurt|saarbruecken|neubrandenburg/;
export const day = value => { const d = new Date(value ?? NaN); return isNaN(d) ? "" : d.toISOString().slice(0, 10); };
