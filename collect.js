// Collects student jobs in Germany from the last 30 days and writes site/jobs.json.
// Sources: Arbeitnow's free job feed, and the public job feeds of the companies in companies.json (they all use Personio).
// Only facts and the link to the ad are saved, never the ad text.   node collect.js
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { findKinds, norm, readAd } from "./site/match.js";

const FEED = "https://www.arbeitnow.com/api/job-board-api", MAX_PAGES = 40, DAYS = 30;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const readJson = async (path, empty) => JSON.parse(await readFile(path, "utf8").catch(() => JSON.stringify(empty)));

async function get(url, tries = 4) {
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
const line = html => plain(html).replace(/\s+/g, " ").trim();

const CITIES = { munich: "München", cologne: "Köln", dusseldorf: "Düsseldorf", nuremberg: "Nürnberg", frankfurt: "Frankfurt am Main", berlijn: "Berlin", hanover: "Hannover" };
export function tidyCity(place, remote) {
  const first = place.split(/[,;|/]| - | oder | or /).map(p => p.replace(/\(.*?\)/g, "").replace(/[^\p{L}\p{M} .-]/gu, "").replace(/\b(hub|office|hybrid|hq|remote|job|headquarters?|zentrale)\b/gi, "").trim()).find(Boolean);
  return CITIES[norm(first ?? "")] ?? (first && !/^(germany|deutschland|homeoffice)$/i.test(first) ? first : remote ? "Remote" : "Germany");
}

// The feed date is refreshed when an old ad is imported again, so the real date and country come from the ad's own page.
export function readPage(html) {
  const date = html.match(/"datePosted"\s*:\s*"([^"]{10,40})"/)?.[1], country = html.match(/"addressCountry"\s*:\s*"(\w{2,20})"/)?.[1];
  return date && !isNaN(Date.parse(date)) ? [new Date(date).toISOString().slice(0, 10), country ?? ""] : null;
}

const job = (title, company, city, url, date, remote, text, types, tags) =>
  ({ t: line(title), co: line(company), ci: [city], u: url, d: date, r: remote, ...readAd(line(title), plain(text), types, tags) });

export const fromArbeitnow = (ads, seen, oldest) => ads.filter(j => seen[j.slug]?.[1] === "DE" && seen[j.slug][0] >= oldest)
  .map(j => job(j.title, j.company_name, tidyCity(j.location, j.remote), j.url, seen[j.slug][0], !!j.remote, j.description, j.job_types, j.tags));

async function arbeitnow(oldest) {
  const feed = new Map(), seen = await readJson("seen.json", {});
  for (let page = 1; page <= MAX_PAGES; page++) {
    const jobs = (await (await get(`${FEED}?page=${page}`)).json()).data;
    if (!jobs.length) break;
    for (const j of jobs) feed.set(j.slug, j);
    await sleep(2000);
  }
  const ads = [...feed.values()].filter(j => j.url.startsWith("https://www.arbeitnow.com/") && findKinds(j.title, j.job_types).length);
  try { // each ad's page is opened once, slowly, and never again
    for (const j of ads) if (!seen[j.slug]) {
      const found = readPage(await (await get(j.url).catch(e => { if (/does not want/.test(e.message)) throw e; return { text: () => "" }; })).text());
      if (found) seen[j.slug] = found;
      await sleep(1500);
    }
  } catch (e) { console.log(e.message); } // the rest gets its turn tomorrow
  await writeFile("seen.json", JSON.stringify(Object.fromEntries(Object.entries(seen).filter(([slug, [d]]) => feed.has(slug) || d >= oldest))));
  return fromArbeitnow(ads, seen, oldest);
}

const ABROAD = /wien|vienna|austria|oesterreich|zuerich|zurich|schweiz|switzerland|london|paris|amsterdam|netherlands|madrid|barcelona|spain|lisbon|milan|italy|dublin|new york|usa|stockholm|copenhagen|denmark|warsaw|poland|prague|athens|budapest|sofia|belgrade|tallinn|india|singapore|dubai/;
export function fromPersonio(slug, company, xml, oldest) {
  const field = (text, name) => text.match(new RegExp(`<${name}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${name}>`))?.[1] ?? "";
  return (xml.match(/<position>[\s\S]*?<\/position>/g) ?? []).flatMap(p => {
    const text = field(p, "jobDescriptions").replace(/<!\[CDATA\[|\]\]>/g, " "), head = p.replace(/<jobDescriptions>[\s\S]*<\/jobDescriptions>/, "");
    const id = field(head, "id"), place = field(head, "office"), date = field(head, "createdAt").slice(0, 10), type = field(head, "employmentType");
    if (!/^\d+$/.test(id) || !/^\d{4}-\d\d-\d\d$/.test(date) || date < oldest || ABROAD.test(norm(place))) return [];
    const j = job(field(head, "name"), company, tidyCity(line(place), /remote/i.test(place)), `https://${slug}.jobs.personio.de/job/${id}`, date, /remote/i.test(place), text,
      [type === "intern" ? "internship" : type, field(head, "seniority") === "student" ? "werkstudent" : ""], [field(head, "department")]);
    return j.k.length ? [j] : [];
  });
}

async function personio(oldest) {
  const jobs = [];
  for (const [slug, company] of Object.entries(await readJson("companies.json", {}))) {
    try { jobs.push(...fromPersonio(slug, company, await (await get(`https://${slug}.jobs.personio.de/xml`, 3)).text(), oldest)); } catch (e) { console.log(e.message); }
    await sleep(1500);
  }
  return jobs;
}

// The same job often appears in several cities or in both sources: one entry, and the company's own page wins.
export function merge(jobs) {
  const byKey = new Map();
  for (const j of jobs) {
    const key = norm(j.t).replace(/[^a-z0-9]+/g, " ").trim(), same = (byKey.get(key) ?? []).find(o => {
      const [a, b] = [o.co, j.co].map(c => norm(c).replace(/[^a-z0-9]/g, ""));
      return a.startsWith(b) || b.startsWith(a);
    });
    if (same) same.ci = [...new Set([...same.ci, ...j.ci])]; else byKey.set(key, [...(byKey.get(key) ?? []), { ...j, ci: [...j.ci] }]);
  }
  return [...byKey.values()].flat().sort((a, b) => b.d.localeCompare(a.d));
}

async function main() {
  const now = Date.now(), oldest = new Date(now - DAYS * 864e5).toISOString().slice(0, 10), old = (await readJson("site/jobs.json", { jobs: [] })).jobs;
  const [own, feed] = await Promise.all([personio(oldest), arbeitnow(oldest).catch(e => (console.log(`Arbeitnow: ${e.message}. Using the jobs we have.`), []))]);
  // Arbeitnow's feed only holds a few days, so its earlier jobs are kept until they are 30 days old. Company feeds always hold every open job.
  const kept = old.filter(j => j.d >= oldest && (!own.length || j.u.startsWith("https://www.arbeitnow.com/"))), list = merge([...own, ...feed, ...kept]);
  console.log(`${own.length} from company pages, ${feed.length} new or current from Arbeitnow, ${kept.length} kept: ${list.length} jobs from the last ${DAYS} days`);
  if (list.length < Math.max(10, old.length * .3)) throw new Error(`Only ${list.length} jobs (last time ${old.length}). Keeping the old list.`);
  await writeFile("site/jobs.json", JSON.stringify({ updated: new Date(now).toISOString(), jobs: list }));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
