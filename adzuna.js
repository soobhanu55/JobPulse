// Runs on Vercel each time the site is built. Writes site/adzuna.json from Adzuna's job API.
// The file is never saved in git: Adzuna's terms ask us to be able to remove its data at any time.
import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { plain } from "./collect.js";
import { readAd } from "./site/match.js";

const SEARCHES = { werkstudent: 5, praktikum: 4, praktikant: 2, "working student": 2, internship: 2, trainee: 2, minijob: 2, "studentische aushilfe": 1, masterarbeit: 1, bachelorarbeit: 1 };

export function toJob(ad) {
  const title = plain(ad.title ?? "").replace(/\s+/g, " ").trim(), { k, a, s, g, gw } = readAd(title, plain(ad.description ?? ""), [ad.contract_time ?? ""], [ad.category?.label ?? ""]);
  if (!k.length || !/^https:\/\/www\.adzuna\.de\//.test(ad.redirect_url ?? "") || isNaN(Date.parse(ad.created))) return null;
  return { t: title, co: plain(ad.company?.display_name ?? "").trim(), c: plain(ad.location?.display_name ?? "").split(",")[0].trim(), u: ad.redirect_url,
    d: new Date(ad.created).toISOString().slice(0, 10), k, a, s, g: gw === "asked" ? g : 0 };
}

async function main({ ADZUNA_ID, ADZUNA_KEY } = process.env) {
  const jobs = new Map();
  if (ADZUNA_ID && ADZUNA_KEY) for (const [what, pages] of Object.entries(SEARCHES)) for (let page = 1; page <= pages; page++) {
    const query = new URLSearchParams({ app_id: ADZUNA_ID, app_key: ADZUNA_KEY, what, max_days_old: 7, sort_by: "date", results_per_page: 50, "content-type": "application/json" });
    const answer = await fetch(`https://api.adzuna.com/v1/api/jobs/de/search/${page}?${query}`, { signal: AbortSignal.timeout(20_000) }).catch(() => null);
    if (!answer?.ok) { console.log(`Adzuna: "${what}" page ${page} failed (${answer?.status ?? "no answer"})`); break; } // never print the address, it holds the key
    const { results = [] } = await answer.json();
    for (const job of results.map(toJob)) if (job) jobs.set(`${job.co}|${job.t}|${job.c}`.toLowerCase(), job);
    if (results.length < 50) break;
  }
  await writeFile("site/adzuna.json", JSON.stringify([...jobs.values()]));
  console.log(ADZUNA_ID && ADZUNA_KEY ? `Adzuna: ${jobs.size} student jobs` : "Adzuna: no key set, skipped");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
