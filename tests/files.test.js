import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { deflateRawSync } from "node:zlib";
import { readPosting, toJob, withoutTwins } from "../careers.js";
import { fromCompany, merge, readPage } from "../collect.js";
import { plain, tidyCity } from "../read.js";
import { readCv } from "../site/cv.js";
import { AREAS, KINDS, SKILLS } from "../site/match.js";

function docx(xml) { // the smallest zip that holds word/document.xml
  const name = Buffer.from("word/document.xml"), data = deflateRawSync(xml), local = Buffer.alloc(30), entry = Buffer.alloc(46), end = Buffer.alloc(22);
  local.writeUInt32LE(0x04034b50); local.writeUInt16LE(name.length, 26);
  entry.writeUInt32LE(0x02014b50); entry.writeUInt16LE(8, 10); entry.writeUInt32LE(data.length, 20); entry.writeUInt16LE(name.length, 28);
  end.writeUInt32LE(0x06054b50); end.writeUInt16LE(1, 10); end.writeUInt32LE(30 + name.length + data.length, 16);
  return new File([local, name, data, entry, name, end], "cv.docx");
}
const pdf = text => {
  const body = `BT /F1 12 Tf 50 700 Td (${text}) Tj ET`;
  return new File([`%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 600 800]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj
4 0 obj<</Length ${body.length}>>stream
${body}
endstream endobj
5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj
trailer<</Root 1 0 R>>`], "CV.PDF");
};

test("Word CV, with table cells and special characters", async () => {
  const text = await readCv(docx("<w:tbl><w:p><w:t>Kenntnisse</w:t></w:p><w:p><w:t>Python &amp; Qualität</w:t></w:p></w:tbl><w:p><w:t>Ausbildung an der Universität</w:t></w:p>"));
  assert.equal(text.trim(), "Kenntnisse\nPython & Qualität\nAusbildung an der Universität");
});
test("PDF CV", async () => assert.match(await readCv(pdf("Working with Python and Docker for two years in Berlin")), /Python and Docker/));
test("clear messages for files we cannot read", async () => {
  await assert.rejects(readCv(new File(["x"], "cv.odt")), /PDF, Word/);
  await assert.rejects(readCv(new File([new Uint8Array(5e6 + 1)], "cv.pdf")), /5 MB/);
  await assert.rejects(readCv(new File(["not a zip"], "cv.docx")), /damaged/);
  await assert.rejects(readCv(new File(["not a pdf"], "cv.pdf")), /could not be read/);
  await assert.rejects(readCv(pdf("")), /scan or a photo/);
  await assert.rejects(readCv(docx("a".repeat(21e6))), /too large/);
});

test("ad text and place names are cleaned", () => {
  assert.equal(plain("&lt;p&gt;Tom &amp;amp; Co&lt;/p&gt;").replace(/\s+/g, " ").trim(), "Tom & Co.");
  assert.equal(tidyCity("🇩🇪 Munich (hybrid)"), "München");
  assert.equal(tidyCity("Köln, Nordrhein-Westfalen, Deutschland"), "Köln");
  assert.equal(tidyCity("Hub - Berlin"), "Berlin");
  assert.equal(tidyCity("Homeoffice", true), "Remote");
  assert.equal(tidyCity("Stuttgart Schockenriedstr. 1"), "Stuttgart");
});
test("the real date and country are read from the ad's page", () => {
  assert.deepEqual(readPage('{"datePosted":"2026-11-04T13:15:37+01:00","addressCountry":"DE"}'), ["2026-11-04", "DE"]);
  assert.equal(readPage("<html></html>"), null);
});

test("the published job list is complete and safe to show", async () => {
  const { jobs, updated } = JSON.parse(await readFile("site/jobs.json", "utf8"));
  assert.ok(jobs.length >= 10 && !isNaN(Date.parse(updated)));
  for (const j of jobs) {
    assert.ok(j.t && j.co && j.ci.length && /^https:\/\/[a-z0-9.-]+\//.test(j.u) && /^(\d{4}-\d\d-\d\d)?$/.test(j.d), j.u);
    assert.ok(!/[<>]/.test(j.t + j.co + j.ci), j.t);
    assert.ok(j.k.length && j.k.every(k => k in KINDS) && j.a.every(a => a in AREAS) && j.s.every(s => s in SKILLS) && j.g >= 0 && j.g <= 6, j.t);
  }
});
test("no third-party code, no inline scripts, and the page may only talk to itself", async () => {
  const csp = JSON.parse(await readFile("vercel.json", "utf8")).headers[0].headers[0].value;
  assert.ok(!/unsafe|https?:|\*/.test(csp) && csp.includes("connect-src 'self'"));
  for (const page of ["index", "privacy"]) assert.ok(!/<script(?![^>]*\bsrc="(?!http))|\son\w+=|<style|\sstyle=/.test(await readFile(`site/${page}.html`, "utf8")), page);
  assert.ok(!/innerHTML|insertAdjacent|\beval\(|sendBeacon|XMLHttpRequest/.test(await readFile("site/app.js", "utf8") + await readFile("site/cv.js", "utf8")));
});

test("a company feed: only student jobs in Germany that are new enough", () => {
  const position = (id, name, office, date, type = "permanent") => `<position><id>${id}</id><office>${office}</office><department>IT</department><name>${name}</name><jobDescriptions><jobDescription><name>Profile</name><value><![CDATA[<p>Python and SQL. German is a plus. ${"We work as a team. ".repeat(12)}</p>]]></value></jobDescription></jobDescriptions><employmentType>${type}</employmentType><createdAt>${date}T10:00:00+00:00</createdAt></position>`;
  const xml = `<workzag-jobs>${position(1, "Working Student Data (m/f/d)", "Munich", "2026-12-20")}${position(2, "Working Student Data", "Vienna", "2026-12-20")}${position(3, "Working Student Data", "Berlin", "2026-10-01")}${position(4, "Senior Engineer", "Berlin", "2026-12-20")}${position(5, "Product team", "Berlin", "2026-12-20", "intern")}${position(6, "Working Student Sales", "Berlin", "2026-12-20").replace(/<value>.*<\/value>/, "<value></value>")}</workzag-jobs>`;
  const jobs = fromCompany("personio", "acme", "ACME", xml, "2026-11-26");
  assert.deepEqual(jobs.map(j => [j.t, j.co, j.ci[0], j.u, j.d, j.k[0], j.g]), [["Working Student Data (m/f/d)", "ACME", "München", "https://acme.jobs.personio.de/job/1", "2026-12-20", "ws", 0], ["Product team", "ACME", "Berlin", "https://acme.jobs.personio.de/job/5", "2026-12-20", "intern", 0]]);
  assert.deepEqual(jobs[0].s.sort(), ["Python", "SQL"]);
});
test("the same job from two sources is shown once, with all its cities", () => {
  const a = { t: "Intern Sales (m/w/d)", co: "ACME", ci: ["Berlin"], d: "2026-12-01", u: "own" }, b = { ...a, t: "Intern Sales (m/w/d) ", co: "Acme GmbH", ci: ["Köln"], u: "feed" };
  assert.deepEqual(merge([a, b, { ...a, co: "Other", u: "other" }, { ...a, co: "Parent Group" }]).map(j => [j.co, j.u, j.ci]), [["ACME", "own", ["Berlin", "Köln"]], ["Other", "other", ["Berlin"]]]);
});

test("the other hiring systems are read into the same shape", () => {
  const text = `Python and SQL. German is a plus. ${"We work as a team. ".repeat(12)}`, when = "2026-12-20T10:00:00Z", title = "Working Student Data";
  const answers = {
    greenhouse: { jobs: [{ title, location: { name: "Munich, Germany" }, absolute_url: "https://x.io/1", first_published: when, content: "&lt;p&gt;" + text }, { title, location: { name: "London" }, absolute_url: "https://x.io/2", first_published: when, content: text }] },
    ashby: { jobs: [{ title, location: "Munich", address: { postalAddress: { addressCountry: "Germany" } }, jobUrl: "https://x.io/1", publishedAt: when, descriptionPlain: text }, { title, location: "Munich", isListed: false, jobUrl: "https://x.io/2", publishedAt: when }] },
    lever: [{ text: title, country: "DE", categories: { location: "Munich" }, hostedUrl: "https://x.io/1", createdAt: Date.parse(when), descriptionPlain: text, lists: [] }],
    workable: { jobs: [{ title, city: "Munich", country: "Germany", url: "https://x.io/1", published_on: "2026-12-20", description: text }, { title, city: "Paris", country: "France", url: "https://x.io/2", published_on: "2026-12-20", description: text }] },
    softgarden: { dataFeedElement: [["DE", "https://x.io/1"], ["AT", "https://x.io/2"]].map(([addressCountry, url]) => ({ item: { title, url, datePosted: when, description: text, employmentType: ["PART_TIME"], jobLocation: { address: { addressLocality: addressCountry === "DE" ? "Munich" : "Vienna", addressCountry } } } })) },
    recruitee: { offers: [{ title, city: "Munich", country_code: "DE", careers_url: "https://x.io/1", published_at: "2026-12-20 10:00:00 UTC", description: text, requirements: "" }, { title, city: "Munich", country_code: "DE", careers_url: "javascript:alert(1)", published_at: "2026-12-20 10:00:00 UTC" }] },
  };
  for (const [system, answer] of Object.entries(answers))
    assert.deepEqual(fromCompany(system, "acme", "ACME", JSON.stringify(answer), "2026-11-26").map(j => [j.t, j.ci[0], j.u, j.d, j.k[0], j.s.length, j.g]), [[title, "München", "https://x.io/1", "2026-12-20", "ws", 2, 0]], system);
});

test("career pages: schema.org as JSON, as page markup, and jobs abroad or too old are dropped", () => {
  const text = `Your task is Python and SQL. ${"We work as a team. ".repeat(12)}`, site = { co: "Lab" }, old = "2026-11-26";
  const json = (country, date) => `<script type="application/ld+json">{"@graph":[{"@type":"JobPosting","title":"Working Student Data","datePosted":"${date}","identifier":{"value":"7"},"description":"${text}","jobLocation":{"address":{"addressCountry":"${country}","addressLocality":"Hamburg"}}}]}</script>`;
  const read = (html, s = site, url = "https://x.de/job/Stuttgart-Student/1/") => toJob(s, url, readPosting(html, url), old);
  assert.deepEqual([read(json("DE", "2026-12-20"))].map(j => [j.t, j.ci[0], j.d, j.g, j.id, j.s.length]), [["Working Student Data", "Hamburg", "2026-12-20", 0, "7", 2]]);
  assert.equal(read(json("US", "2026-12-20")), null);
  assert.equal(read(json("DE", "2026-10-01")), null);
  const markup = date => `<span itemprop="title">Working Student Data</span>${date}<span itemprop="description">${text}</span><div class="applylink">Apply in deutsch</div>`;
  assert.equal(read(markup('<meta itemprop="streetAddress" content="Ilmenau, DE, 98693"><meta itemprop="datePosted" content="Sun Dec 06 02:00:00 UTC 2026">')).ci[0], "Ilmenau");
  assert.equal(read(markup("")), null);
  assert.equal(read(markup('<meta itemprop="streetAddress" content="Valencia, ES"><meta itemprop="datePosted" content="Sun Dec 06 02:00:00 UTC 2026">'), { co: "Lab", german: true }), null);
  assert.equal(read(markup("").replace("Data", "Data (m/w/d)"), { co: "Lab", undated: true }, "https://x.de/job/Waldkirch-Student/1/").ci[0], "Waldkirch");
  assert.deepEqual([read(markup(""), { co: "Lab", german: true })].map(j => [j.ci[0], j.d]), [["Stuttgart", ""]]);
});

test("a job published in German and English is shown once", () => {
  const j = (n, gw, city = "Kiel") => ({ co: "DLR", ci: [city], gw, u: `https://jobs.dlr.de/job/x/${n}/` });
  assert.deepEqual(withoutTwins([j(1418200533, "implied"), j(1418200633, "none"), j(1418200433, "implied", "Bonn"), j(1419999999, "implied")]).map(x => x.u.split("/").at(-2)), ["1418200633", "1418200433", "1419999999"]);
});

test("no name on the page looks like an advert, because ad blockers would hide it", async () => {
  const code = await readFile("site/index.html", "utf8") + await readFile("site/app.js", "utf8");
  for (const [, names] of code.matchAll(/(?:id|class|className)(?:=|: ?)"([^"]+)"/g)) for (const name of names.split(/\s+/)) assert.ok(!/^(ads?|advert\w*|banner|sponsor\w*|promo\w*)([-_A-Z]|$)/.test(name), name);
});

test("places are tidied and jobs abroad are left out", () => {
  assert.deepEqual(["DE-Berlin", "Frankfurt a. M.", "Bad Essen", "Cologne, Germany", "Bundesweit", "Norderstedt bei Hamburg"].map(p => tidyCity(p, false)), ["Berlin", "Frankfurt am Main", "Bad Essen", "Köln", "Germany", "Norderstedt bei Hamburg"]);
  const page = (title, place) => `<meta property="og:title" content="${title}" /><script>x('itemprop="description"')</script><meta itemprop="streetAddress" content="${place}"><div itemprop="description">${"We build sensors with Python. ".repeat(12)}</div>`;
  const co = { co: "SICK", undated: true }, open = (title, place) => toJob(co, "https://jobs.sick.com/job/x/1/", readPosting(page(title, place), "https://jobs.sick.com/job/x/1/"), "2026-01-01")?.ci[0];
  assert.deepEqual([open("Thesis: Sensors", "Waldkirch"), open("Quality Intern", "Juarez, MX"), open("Intern (m/w/d)", "Graz")], ["Waldkirch", undefined, undefined]);
});
