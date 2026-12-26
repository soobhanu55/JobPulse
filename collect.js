// Collects this week's student jobs in Germany from Arbeitnow's free job feed and writes site/jobs.json.
// Only facts and the link to the ad are saved, never the ad text.   node collect.js
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { findKinds, norm, readAd } from "./site/match.js";

const FEED = "https://www.arbeitnow.com/api/job-board-api", DAY = 864e5, MAX_PAGES = 60;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const readJson = async (path, empty) => JSON.parse(await readFile(path, "utf8").catch(() => JSON.stringify(empty)));

async function get(url, tries = 5) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": "JobPulse (free student project)" }, signal: AbortSignal.timeout(30_000) });
      if (r.status === 404 || r.status === 410) return null;
      if (r.status === 429 && i < tries) { await sleep(1000 * Math.min(90, +r.headers.get("retry-after") || 20 * i)); continue; } // asked to slow down
      if (!r.ok) throw new Error(`${r.status} for ${url}`);
      return r;
    } catch (e) {
      if (i === tries) throw e;
      await sleep(3000 * i);
    }
  }
}

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const strip = html => html.replace(/<\/(p|li|h\d|div|ul)>|<br[^>]*>/gi, ".\n").replace(/<[^>]*>/g, " ");
const decode = text => text.replace(/&(#x?[\da-f]+|\w+);/gi, (all, e) => e[0] !== "#" ? ENTITIES[e.toLowerCase()] ?? all
  : String.fromCodePoint(Math.min(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1), 0x10ffff) || 32));
export const plain = html => decode(strip(decode(strip(html)))); // some ads arrive escaped twice

export function tidyCity(place, remote) {
  const first = place.split(/[,;|/]| - /).map(p => p.replace(/[^\p{L}\p{M} .-]/gu, "").replace(/\b(hub|office|hybrid|hq|remote|job)\b/gi, "").trim()).find(Boolean);
  const known = { munich: "München", cologne: "Köln", dusseldorf: "Düsseldorf", nuremberg: "Nürnberg", frankfurt: "Frankfurt am Main", berlijn: "Berlin", hanover: "Hannover" };
  return known[norm(first)] ?? (first && !/^(germany|deutschland|homeoffice)$/i.test(first) ? first : remote ? "Remote" : "Germany");
}

// The feed date is refreshed when an old ad is imported again, so the real date and country come from the ad's own page.
export function readPage(html) {
  const date = html.match(/"datePosted"\s*:\s*"([^"]{10,40})"/)?.[1], country = html.match(/"addressCountry"\s*:\s*"(\w{2,20})"/)?.[1];
  return date && !isNaN(Date.parse(date)) ? [new Date(date).toISOString().slice(0, 10), country ?? ""] : null;
}

async function main() {
  const now = Date.now(), feed = new Map();
  for (let page = 1; page <= MAX_PAGES; page++) {
    const jobs = (await (await get(`${FEED}?page=${page}`)).json()).data;
    for (const j of jobs) feed.set(j.slug, j);
    if (!jobs.length || jobs.at(-1).created_at * 1000 < now - 7 * DAY) break;
    await sleep(2000);
  }
  const picked = [...feed.values()].filter(j => j.url.startsWith("https://www.arbeitnow.com/") && findKinds(j.title, j.job_types).length);

  const old = await readJson("seen.json", {}), seen = {}, queue = [...picked];
  await Promise.all([1, 2, 3].map(async () => {
    for (let j; (j = queue.pop());) {
      seen[j.slug] = old[j.slug];
      if (seen[j.slug]) continue;
      const page = await get(j.url).catch(() => null);
      const found = page && readPage(await page.text());
      if (found) seen[j.slug] = found; else delete seen[j.slug];
      await sleep(400);
    }
  }));

  const jobs = new Map(), oldest = new Date(now - 7 * DAY).toISOString().slice(0, 10);
  for (const j of picked) {
    const [d, country] = seen[j.slug] ?? [];
    if (country !== "DE" || d < oldest) continue;
    const city = tidyCity(j.location, j.remote), key = norm(`${j.company_name}|${j.title}`), same = jobs.get(key);
    if (same) { if (!same.ci.includes(city)) same.ci.push(city); continue; }
    jobs.set(key, { t: plain(j.title).trim(), co: plain(j.company_name).trim(), ci: [city], u: j.url, d, r: !!j.remote, ...readAd(j.title, plain(j.description), j.job_types, j.tags) });
  }

  const list = [...jobs.values()].sort((a, b) => b.d.localeCompare(a.d)), before = (await readJson("site/jobs.json", { jobs: [] })).jobs.length;
  console.log(`${feed.size} in the feed, ${picked.length} for students, ${list.length} in Germany and really from the last 7 days`);
  if (list.length < Math.max(10, before * .3)) throw new Error(`Only ${list.length} jobs (last time ${before}). Keeping the old list.`);
  await writeFile("site/jobs.json", JSON.stringify({ updated: new Date(now).toISOString(), jobs: list }));
  await writeFile("seen.json", JSON.stringify(seen));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
