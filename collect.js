// Collects student jobs in Germany from the last 30 days and writes site/jobs.json.
// Sources: Arbeitnow's free job feed, and the public job feeds of the companies in companies.json (from five hiring systems).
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
  const first = place.split(/[,;|/]| - | oder | or /).map(p => p.replace(/\(.*?\)/g, "").replace(/\s+\S*(str\.|stra(ss|ß)e).*$/i, "").replace(/[^\p{L}\p{M} .-]/gu, "").replace(/\b(hub|office|hybrid|hq|remote|job|headquarters?|zentrale)\b/gi, "").trim()).find(Boolean);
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

const GERMANY = /german|deutschland|berlin|muenchen|munich|hamburg|koeln|cologne|frankfurt|stuttgart|duesseldorf|dusseldorf|leipzig|dresden|heidelberg|karlsruhe|freiburg|potsdam|nuernberg|darmstadt|ingolstadt|gilching|ottobrunn/;
const ABROAD = /wien|vienna|austria|oesterreich|zuerich|zurich|schweiz|switzerland|london|paris|amsterdam|netherlands|madrid|barcelona|spain|lisbon|milan|italy|dublin|new york|usa|stockholm|copenhagen|denmark|warsaw|poland|prague|athens|budapest|sofia|belgrade|tallinn|india|singapore|dubai/;
const day = value => { const d = new Date(value ?? NaN); return isNaN(d) ? "" : d.toISOString().slice(0, 10); };
const field = (xml, name) => xml.match(new RegExp(`<${name}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${name}>`))?.[1] ?? "";

// The public job lists of five hiring systems. Each one is turned into the same simple shape.
export const SYSTEMS = {
  personio: { url: c => `https://${c}.jobs.personio.de/xml`, read: (xml, c) => (xml.match(/<position>[\s\S]*?<\/position>/g) ?? []).map(p => {
    const head = p.replace(/<jobDescriptions>[\s\S]*<\/jobDescriptions>/, ""), place = field(head, "office"), type = field(head, "employmentType");
    return { title: field(head, "name"), place, german: !ABROAD.test(norm(place)), url: `https://${c}.jobs.personio.de/job/${field(head, "id")}`, date: field(head, "createdAt"),
      text: field(p, "jobDescriptions").replace(/<!\[CDATA\[|\]\]>/g, " "), types: [type === "intern" ? "internship" : type, field(head, "seniority") === "student" ? "werkstudent" : ""], tags: [field(head, "department")] };
  }) },
  greenhouse: { url: c => `https://boards-api.greenhouse.io/v1/boards/${c}/jobs?content=true`, read: text => JSON.parse(text).jobs.map(j => (
    { title: j.title, place: j.location?.name, url: j.absolute_url, date: j.first_published, text: j.content, tags: (j.departments ?? []).map(d => d.name) })) },
  ashby: { url: c => `https://api.ashbyhq.com/posting-api/job-board/${c}`, read: text => JSON.parse(text).jobs.filter(j => j.isListed !== false).map(j => (
    { title: j.title, place: j.location, german: /german|^de$/i.test(j.address?.postalAddress?.addressCountry ?? ""), url: j.jobUrl, date: j.publishedAt, text: j.descriptionPlain, types: [j.employmentType], tags: [j.department], remote: j.isRemote })) },
  lever: { url: c => `https://api.lever.co/v0/postings/${c}?mode=json`, read: text => JSON.parse(text).map(j => (
    { title: j.text, place: j.categories?.location, german: j.country === "DE", url: j.hostedUrl, date: j.createdAt, text: [j.descriptionPlain, ...(j.lists ?? []).map(l => `${l.text} ${l.content}`), j.additionalPlain].join("\n"),
      types: [j.categories?.commitment], tags: [j.categories?.team] })) },
  recruitee: { url: c => `https://${c}.recruitee.com/api/offers/`, read: text => JSON.parse(text).offers.map(j => (
    { title: j.title, place: j.city || j.location, german: j.country_code === "DE", url: j.careers_url, date: j.published_at?.replace(" UTC", "Z").replace(" ", "T"), text: `${j.description} ${j.requirements}`, types: [j.employment_type_code], tags: [j.department], remote: j.remote })) },
};

export const fromCompany = (system, slug, company, text, oldest) => SYSTEMS[system].read(text, slug).flatMap(({ title, place, german, url, date, text, types = [], tags = [], remote }) => {
  const words = list => list.filter(Boolean).map(String), where = line(place ?? ""), far = remote || /remote/i.test(where);
  if (!title || !/^https:\/\//.test(url ?? "") || day(date) < oldest || !(german || GERMANY.test(norm(where)))) return [];
  if (line(text ?? "").length < 200) return []; // some lists come without the ad text, and then we cannot tell the skills or the German level
  const j = job(title, company, tidyCity(where, far), url, day(date), !!far, text ?? "", words(types), words(tags));
  return j.k.length ? [j] : [];
});

// One company at a time per system, with a pause. Returns the jobs, and the companies we could not read today.
async function companies(oldest) {
  const jobs = [], failed = new Set();
  await Promise.all(Object.entries(await readJson("companies.json", {})).map(async ([system, list]) => {
    for (const [slug, company] of Object.entries(list)) {
      try { jobs.push(...fromCompany(system, slug, company, await (await get(SYSTEMS[system].url(slug), 3)).text(), oldest)); } catch (e) { failed.add(company); console.log(`${company}: ${e.message}`); }
      await sleep(1500);
    }
  }));
  return { jobs, failed };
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
  const [{ jobs: own, failed }, feed] = await Promise.all([companies(oldest), arbeitnow(oldest).catch(e => (console.log(`Arbeitnow: ${e.message}. Using the jobs we have.`), []))]);
  // Arbeitnow's feed only holds a few days, so its earlier jobs are kept until they are 30 days old. Company lists always hold every open job.
  const kept = old.filter(j => j.d >= oldest && (j.u.startsWith("https://www.arbeitnow.com/") || failed.has(j.co))), list = merge([...own, ...feed, ...kept]);
  console.log(`${own.length} from company pages, ${feed.length} new or current from Arbeitnow, ${kept.length} kept: ${list.length} jobs from the last ${DAYS} days`);
  if (list.length < Math.max(10, old.length * .3)) throw new Error(`Only ${list.length} jobs (last time ${old.length}). Keeping the old list.`);
  await writeFile("site/jobs.json", JSON.stringify({ updated: new Date(now).toISOString(), jobs: list }));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
