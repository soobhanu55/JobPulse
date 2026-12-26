import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { deflateRawSync } from "node:zlib";
import { toJob } from "../adzuna.js";
import { plain, readPage, tidyCity } from "../collect.js";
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
});
test("the real date and country are read from the ad's page", () => {
  assert.deepEqual(readPage('{"datePosted":"2026-11-04T13:15:37+01:00","addressCountry":"DE"}'), ["2026-11-04", "DE"]);
  assert.equal(readPage("<html></html>"), null);
});

test("the published job list is complete and safe to show", async () => {
  const { jobs, updated } = JSON.parse(await readFile("site/jobs.json", "utf8"));
  assert.ok(jobs.length >= 10 && !isNaN(Date.parse(updated)));
  for (const j of jobs) {
    assert.ok(j.t && j.co && j.ci.length && j.u.startsWith("https://www.arbeitnow.com/") && /^\d{4}-\d\d-\d\d$/.test(j.d), j.u);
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

test("an Adzuna ad becomes a short job, and unsafe or senior ones are dropped", () => {
  const ad = { title: "<strong>Werkstudent</strong> Data (m/w/d)", company: { display_name: "ACME" }, location: { display_name: "Berlin, Deutschland" }, created: "2026-12-24T10:00:00Z",
    description: "Python und SQL ...", redirect_url: "https://www.adzuna.de/land/ad/1", category: { label: "IT-Stellen" } };
  assert.deepEqual(toJob(ad), { t: "Werkstudent Data (m/w/d)", co: "ACME", c: "Berlin", u: ad.redirect_url, d: "2026-12-24", k: ["ws"], a: ["data"], s: ["Python", "SQL"], g: 0 });
  assert.equal(toJob({ ...ad, redirect_url: "javascript:alert(1)" }), null);
  assert.equal(toJob({ ...ad, title: "Senior Engineer" }), null);
});
