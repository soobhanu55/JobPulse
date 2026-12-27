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

const CITIES = { munich: "München", cologne: "Köln", dusseldorf: "Düsseldorf", nuremberg: "Nürnberg", frankfurt: "Frankfurt am Main", berlijn: "Berlin", hanover: "Hannover" };
export function tidyCity(place, remote) {
  const first = place.split(/[,;|/]| - | oder | or /).map(p => p.replace(/\(.*?\)/g, "").replace(/\s+\S*(str\.|stra(ss|ß)e).*$/i, "").replace(/[^\p{L}\p{M} .-]/gu, "").replace(/\b(hub|office|hybrid|hq|remote|job|headquarters?|zentrale)\b/gi, "").trim()).find(Boolean);
  return CITIES[norm(first ?? "")] ?? (first && !/^(germany|deutschland|homeoffice)$/i.test(first) ? first : remote ? "Remote" : "Germany");
}

export const job = (title, company, city, url, date, remote, text, types, tags) =>
  ({ t: line(title), co: line(company), ci: [city], u: url, d: date, r: remote, ...readAd(line(title), plain(text), types, tags), w: cvWords(line(title), plain(text)) });

export const GERMANY = /german|deutschland|berlin|muenchen|munich|hamburg|koeln|cologne|frankfurt|stuttgart|duesseldorf|dusseldorf|leipzig|dresden|heidelberg|karlsruhe|freiburg|potsdam|nuernberg|darmstadt|ingolstadt|gilching|ottobrunn/;
export const day = value => { const d = new Date(value ?? NaN); return isNaN(d) ? "" : d.toISOString().slice(0, 10); };
