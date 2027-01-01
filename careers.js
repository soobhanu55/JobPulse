// Student jobs from the career sites of research institutes and large companies.
// Each site's own list says which jobs are open. A job page is read once, slowly, and only its facts are kept.
import { readFile, writeFile } from "node:fs/promises";
import { ABROAD, GERMANY, day, get, job, line, readJson, sleep, tidyCity } from "./read.js";
import { findKinds, norm } from "./site/match.js";

const STUDENT = /werkstud|working.?student|\bstudent|studentische|praktik|\binterns?(hip)?\b|thesis|masterarbeit|bachelorarbeit|abschlussarbeit|hiwi|trainee/;
const PER_RUN = 250; // pages per site and run; the rest follows in the next one

const locs = async url => [...(await (await get(url)).text()).matchAll(/<url>[\s\S]*?<loc>\s*(.*?)\s*<\/loc>([\s\S]*?)<\/url>/g)].map(m => ({ url: m[1].replace(/&amp;/g, "&").replace(/&apos;/g, "'"), changed: m[2].match(/<lastmod>(\S{10})/)?.[1] ?? "" }));
const words = url => { try { return norm(decodeURIComponent(url)).replace(/[-_/+*()]+/g, " "); } catch { return norm(url); } };
const titled = part => async sitemap => (await locs(sitemap)).filter(x => x.url.includes(part) && STUDENT.test(words(x.url)));

// Onlyfy pages carry their content as data for the browser: the newest jobs first, ten at a time, and the ad as the longest text of its page.
const data = html => [...html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)].map(m => JSON.parse(m[1])).join("");
const ONLYFY = {
  async find(list, oldest) {
    const found = [];
    for (let page = 1; page <= 10; page++) {
      const rows = [...data(await (await get(`${list}?page=${page}`, 2)).text()).matchAll(/"publishedAt":"([^"]+)","id":\d+,"title":("(?:[^"\\]|\\.)*"),"cityName":("(?:[^"\\]|\\.)*"|null),"positionTypeName":("(?:[^"\\]|\\.)*"|null),"jobAdUrl":"([^"]+)"/g)]
        .map(([, date, title, place, type, url]) => ({ url, date: day(date), title: JSON.parse(title), place: JSON.parse(place), type: JSON.parse(type) ?? "" }));
      found.push(...rows.filter(r => r.date >= oldest && STUDENT.test(norm(`${r.title} ${r.type}`))));
      if (rows.length < 10 || rows.at(-1).date < oldest) break;
      await sleep(1100);
    }
    return found;
  },
  read: (html, { title, place, date }) => ({ title, place, date, text: data(html).split(/\n(?=[0-9a-f]+:)/).filter(r => /^[0-9a-f]+:T/.test(r)).map(r => r.slice(r.indexOf(",") + 1)).sort((a, b) => b.length - a.length)[0] ?? "" }),
};

// More employers whose site has the same kind of list. Their address is all we need.
const MORE = Object.entries(JSON.parse(await readFile(new URL("careers.json", import.meta.url), "utf8"))).map(([host, co]) => host.endsWith(".onlyfy.jobs") ? { co, list: `https://${host}/de`, ...ONLYFY }
  : { co, list: `https://${host}/sitemap.xml`, find: titled("/job/"), german: host.endsWith(".de"), undated: true });

export const SITES = [
  ...MORE,
  { co: "Fraunhofer", list: "https://jobs.fraunhofer.de/sitemap.xml", find: titled("/job/"), area: "sci" },
  { co: "DLR", list: "https://jobs.dlr.de/sitemap.xml", find: titled("/job/"), german: true, area: "eng" },
  { co: "Mercedes-Benz", list: "https://jobs.mercedes-benz.com/de-sitemap.xml", find: titled("/de/"), area: "eng" },
  { co: "Airbus", list: "https://ag.wd3.myworkdayjobs.com/Airbus/siteMap.xml", find: titled("/job/") },
  { co: "Porsche", list: "https://jobs.porsche.com/sitemap.xml", find: async (list, oldest) => (await locs(list)).filter(x => x.url.includes("ac=jobad") && x.changed >= oldest) },
  { co: "Infineon", list: "https://jobs.infineon.com/api/pcsx/search?domain=infineon.com&location=Germany", read: readInfineon, page: url => `https://jobs.infineon.com/api/pcsx/position_details?domain=infineon.com&position_id=${url.split("/").pop()}`, find: async (list, oldest) => {
    const found = new Map();
    for (const query of ["working student", "werkstudent", "internship", "praktikum", "thesis"]) for (let start = 0; start < 60; start += 10) {
      const { positions = [] } = (await (await get(`${list}&query=${encodeURIComponent(query)}&start=${start}`)).json()).data ?? {};
      for (const p of positions) if (STUDENT.test(norm(p.name)) && day(p.postedTs * 1000) >= oldest) found.set(p.id, { url: `https://jobs.infineon.com/careers/job/${p.id}` });
      if (positions.length < 10) break;
      await sleep(1500);
    }
    return [...found.values()];
  } },
];

function readInfineon(text) {
  const p = JSON.parse(text).data;
  return { id: p.displayJobId, title: p.name, date: day(p.postedTs * 1000), place: p.locations?.[0], german: /, DE$/.test(p.standardizedLocations?.[0] ?? ""), text: p.jobDescription };
}

const meta = (html, name) => html.match(new RegExp(`itemprop="${name}"[^>]*content="([^"]*)"`))?.[1] ?? "";

// Most sites describe a job in schema.org form, either as JSON or inside the page.
export function readPosting(html, url) {
  for (const [, block] of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)) if (block.includes("JobPosting")) try {
    const data = JSON.parse(block.slice(block.search(/[[{]/))), p = [data, data["@graph"]].flat(2).find(x => x?.["@type"] === "JobPosting");
    const { addressCountry: c, addressLocality } = [p.jobLocation].flat()[0]?.address ?? {}, country = c?.name ?? c ?? "";
    return { id: p.identifier?.value, title: p.title, date: day(p.datePosted), place: addressLocality, german: /^(de|germany|deutschland)$/i.test(country), abroad: !!country, text: p.description };
  } catch { /* try the next block */ }
  html = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "");
  const start = html.indexOf('itemprop="description"');
  if (start < 0) return null;
  const end = html.slice(start).search(/class="applylink|id="similar-jobs"|id="footer"/), title = html.match(/property="og:title"[^>]*content="([^"]+)"/)?.[1] ?? html.match(/itemprop="title"[^>]*>([\s\S]*?)<\/span>/)?.[1];
  const place = meta(html, "streetAddress"), city = decodeURIComponent(url).match(/\/job\/([^-/]+)/)?.[1];
  return { title, date: day(meta(html, "datePosted")), place: place || city, german: /, DE\b/.test(place), abroad: /, (?!DE\b)[A-Z]{2}\b/.test(place), text: html.slice(html.indexOf(">", start) + 1, end < 0 ? start + 15000 : start + end) };
}

export function toJob(site, url, posting, oldest) {
  if (!posting?.title || (posting.date && posting.date < oldest) || (!posting.date && !site.german && !site.undated)) return null;
  const place = line(posting.place ?? ""), away = posting.abroad || ABROAD.test(norm(place)) || ABROAD.test(words(url));
  const here = posting.german || (!away && (site.german || GERMANY.test(norm(place)) || GERMANY.test(words(url).split(" job ").pop()) || /\(?\b[mwd]\s?\/\s?[mwd]\s?\/\s?[mwdx]\b/i.test(posting.title))); // "(m/w/d)" is only written in German ads
  if (!here || line(posting.text ?? "").length < 200) return null;
  const j = job(posting.title, site.co, tidyCity(place, /remote/i.test(place)), url, posting.date, false, posting.text, [], []);
  if (j.a[0] === "other" && site.area) j.a = [site.area];
  return j.k.length ? { ...j, id: posting.id } : null;
}

// Fraunhofer and DLR publish a job in German and in English under neighbouring numbers. Keep the English one.
export function withoutTwins(jobs) {
  if (!/^(Fraunhofer|DLR)$/.test(jobs[0]?.co)) return jobs;
  const number = j => +(j.u.match(/\/(\d{6,})\/$/)?.[1] ?? NaN), english = jobs.filter(j => j.gw === "none" || j.gw === "optional");
  return jobs.filter(j => !(j.gw === "implied" && english.some(e => e.co === j.co && e.ci[0] === j.ci[0] && Math.abs(number(e) - number(j)) <= 200)));
}

export async function careers(oldest, old, perRun = PER_RUN) {
  const known = new Map(old.map(j => [j.u, j])), skipped = await readJson("skipped.json", {}), failed = new Set(), jobs = [], skip = {};
  const today = day(Date.now());
  const collect = async site => {
    const mine = [], passed = [];
    try {
      const open = await site.find(site.list, oldest), before = new Set(skipped[site.co] ?? []);
      let pages = 0;
      for (const item of open) {
        const { url } = item, old = known.get(url), keep = () => { if (old && findKinds(old.t).length && !ABROAD.test(norm(old.ci[0]))) mine.push(old); };
        if (old?.w) { keep(); continue; }
        if (!old && before.has(url)) { passed.push(url); continue; }
        if (++pages > perRun) { keep(); continue; }
        const text = await get(site.page?.(url) ?? url, 3).then(r => r.text()).catch(e => { if (/does not want/.test(e.message)) throw e; return ""; });
        await sleep(1200);
        if (!text) { keep(); continue; }
        const j = toJob(site, url, site.read ? site.read(text, item) : readPosting(text, url), oldest);
        // some sites give no date: a job we meet for the first time later on gets that day, the ones already open stay without a date
        if (j) mine.push(j.d ? j : { ...j, d: old ? old.d : site.co in skipped ? today : "" }); else passed.push(url);
      }
      console.log(`${site.co}: ${open.length} open student pages, ${Math.min(pages, perRun)} read, ${mine.length} jobs`);
    } catch (e) { failed.add(site.co); console.log(`${site.co}: ${e.message}`); }
    const ids = new Set(); // the same job in German and English: keep the one that asks for less German
    jobs.push(...withoutTwins(mine).sort((a, b) => a.g - b.g).filter(j => !j.id || !ids.has(j.id) && ids.add(j.id)));
    skip[site.co] = failed.has(site.co) ? skipped[site.co] ?? [] : passed;
  };
  const shared = SITES.filter(s => s.find === ONLYFY.find); // these share one system, so one after the other
  await Promise.all([...SITES.filter(s => !shared.includes(s)).map(collect), (async () => { for (const s of shared) { await collect(s); await sleep(1100); } })()]);
  await writeFile("skipped.json", JSON.stringify(skip));
  return { jobs, failed };
}
