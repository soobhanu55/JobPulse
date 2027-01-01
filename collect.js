// Collects student jobs in Germany from the last 30 days and writes site/jobs.json.
// Sources: Arbeitnow's free job feed, and the public job feeds of the companies in companies.json (from six hiring systems),
// and the career sites in careers.js.
// Only facts and the link to the ad are saved, never the ad text.   node collect.js
import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { careers } from "./careers.js";
import { ABROAD, GERMANY, day, get, job, line, plain, readJson, sleep, tidyCity } from "./read.js";
import { findKinds, norm } from "./site/match.js";

const FEED = "https://www.arbeitnow.com/api/job-board-api", MAX_PAGES = 40, DAYS = 30, PAUSE = { workable: 6000 };
// The feed date is refreshed when an old ad is imported again, so the real date and country come from the ad's own page.
export function readPage(html) {
  const date = html.match(/"datePosted"\s*:\s*"([^"]{10,40})"/)?.[1], country = html.match(/"addressCountry"\s*:\s*"(\w{2,20})"/)?.[1];
  return date && !isNaN(Date.parse(date)) ? [new Date(date).toISOString().slice(0, 10), country ?? ""] : null;
}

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
  } catch (e) { console.log(e.message); } // the rest gets its turn in the next run
  await writeFile("seen.json", JSON.stringify(Object.fromEntries(Object.entries(seen).filter(([slug, [d]]) => feed.has(slug) || d >= oldest))));
  return fromArbeitnow(ads, seen, oldest);
}

// Personio names no country, only the office, so the ad itself has to tell.
const inGermany = text => /germany|deutschland/.test(text) || /\bund\b[^]*\bund\b/.test(text) && !/schweiz|oesterreich|kollektivvertrag|\bchf\b/.test(text);
const field = (xml, name) => xml.match(new RegExp(`<${name}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${name}>`))?.[1] ?? "";

// The public job lists of seven hiring systems. Each one is turned into the same simple shape.
export const SYSTEMS = {
  personio: { url: c => `https://${c}.jobs.personio.de/xml`, read: (xml, c) => (xml.match(/<position>[\s\S]*?<\/position>/g) ?? []).map(p => {
    const head = p.replace(/<jobDescriptions>[\s\S]*<\/jobDescriptions>/, ""), place = field(head, "office"), type = field(head, "employmentType");
    return { title: field(head, "name"), place, german: inGermany(norm(field(p, "jobDescriptions"))), url: `https://${c}.jobs.personio.de/job/${field(head, "id")}`, date: field(head, "createdAt"),
      text: field(p, "jobDescriptions").replace(/<!\[CDATA\[|\]\]>/g, " "), types: [type === "intern" ? "internship" : type === "trainee" ? "" : type, /* "trainee" is what Personio calls vocational training */ field(head, "seniority") === "student" ? "werkstudent" : ""], tags: [field(head, "department")] };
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
  workable: { url: c => `https://apply.workable.com/api/v1/widget/accounts/${c}?details=true`, read: text => JSON.parse(text).jobs.map(j => (
    { title: j.title, place: j.city, german: j.country === "Germany", url: j.url, date: j.published_on, text: j.description, types: [j.employment_type], tags: [j.department], remote: j.telecommuting })) },
  softgarden: { url: c => `https://${c}.career.softgarden.de/jobs.feed.json`, read: text => (JSON.parse(text).dataFeedElement ?? []).map(({ item: j }) => {
    const { addressLocality, addressCountry } = [j.jobLocation].flat()[0]?.address ?? {};
    return { title: j.title, place: addressLocality, german: /^(de|deu|germany|deutschland)$/i.test(addressCountry?.name ?? addressCountry ?? ""), url: j.url, date: j.datePosted, text: j.description, types: [[j.employmentType].flat().includes("INTERN") && "internship"] };
  }) },
};

export const fromCompany = (system, slug, company, text, oldest) => SYSTEMS[system].read(text, slug).flatMap(({ title, place, german, url, date, text, types = [], tags = [], remote }) => {
  const words = list => list.filter(Boolean).map(String), where = line(place ?? ""), far = remote || /remote/i.test(where);
  if (!title || !/^https:\/\//.test(url ?? "") || day(date) < oldest || ABROAD.test(norm(where)) && !GERMANY.test(norm(where)) || !(german || GERMANY.test(norm(where)))) return [];
  if (line(text ?? "").length < 200) return []; // some lists come without the ad text, and then we cannot tell the skills or the German level
  const j = job(title, company, tidyCity(where, far), url, day(date), !!far, text ?? "", words(types), words(tags));
  return j.k.length ? [j] : [];
});

// One company at a time per system, with a pause. Returns the jobs, and the companies we could not read today.
async function companies(oldest) {
  const jobs = [], failed = new Set();
  await Promise.all(Object.entries(await readJson("companies.json", {})).map(async ([system, list]) => {
    let inARow = 0; // a system that stops answering is left alone until the next run
    for (const [slug, company] of Object.entries(list)) {
      if (inARow === 5) { failed.add(company); continue; }
      try { jobs.push(...fromCompany(system, slug, company, await (await get(SYSTEMS[system].url(encodeURIComponent(slug)), 3)).text(), oldest)); inARow = 0; }
      catch (e) { failed.add(company); if (!/^404/.test(e.message)) inARow++; console.log(`${company}: ${e.message}`); }
      await sleep(PAUSE[system] ?? 600);
    }
    console.log(`${system}: ${Object.keys(list).length} companies${inARow === 5 ? ", stopped early" : ""}`);
  }));
  return { jobs, failed };
}

// The same job often appears in several cities or in both sources: one entry, and the company's own page wins.
export function merge(jobs) {
  const byKey = new Map();
  for (const j of jobs) {
    const key = norm(j.t).replace(/[^a-z0-9]+/g, " ").trim(), same = (byKey.get(key) ?? []).find(o => {
      const [a, b] = [o.co, j.co].map(c => norm(c).replace(/[^a-z0-9]/g, ""));
      return a.startsWith(b) || b.startsWith(a) || o.u === j.u; // a group and its companies list the same page
    });
    if (same) same.ci = [...new Set([...same.ci, ...j.ci])]; else byKey.set(key, [...(byKey.get(key) ?? []), { ...j, ci: [...j.ci] }]);
  }
  return [...byKey.values()].flat().sort((a, b) => b.d.localeCompare(a.d));
}

async function main() {
  const now = Date.now(), oldest = new Date(now - DAYS * 864e5).toISOString().slice(0, 10), old = (await readJson("site/jobs.json", { jobs: [] })).jobs;
  const [{ jobs: own, failed }, sites, feed] = await Promise.all([companies(oldest), careers(oldest, old), arbeitnow(oldest).catch(e => (console.log(`Arbeitnow: ${e.message}. Using the jobs we have.`), []))]);
  // Arbeitnow's feed only holds a few days, so its earlier jobs are kept until they are 30 days old. Company lists always hold every open job.
  const kept = old.filter(j => (!j.d || j.d >= oldest) && (j.u.startsWith("https://www.arbeitnow.com/") || failed.has(j.co) || sites.failed.has(j.co))), list = merge([...own, ...sites.jobs, ...feed, ...kept]);
  const since = new Map(old.map(j => [j.u, j.n ?? j.d])), today = new Date(now).toISOString().slice(0, 10);
  for (const j of list) j.n = since.get(j.u) ?? today; // the day a job came into our list, for "new since your last visit"
  console.log(`${own.length} from company lists, ${sites.jobs.length} from career sites, ${feed.length} new or current from Arbeitnow, ${kept.length} kept: ${list.length} jobs from the last ${DAYS} days`);
  if (list.length < Math.max(10, old.length * .3)) throw new Error(`Only ${list.length} jobs (last time ${old.length}). Keeping the old list.`);
  await writeFile("site/jobs.json", JSON.stringify({ updated: new Date(now).toISOString(), jobs: list }));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
