import assert from "node:assert/strict";
import { test } from "node:test";
import { AREAS, KINDS, SKILLS, advise, browse, englishInCv, englishNeeded, findAreas, findKinds, findSkills, germanInCv, germanNeeded, languageNamed, languagesInCv, nearby, otherLanguages, rank, readAd, score, wanted } from "../site/match.js";

const me = (skills, more) => ({ skills: new Set(skills), areas: new Set(["data"]), kinds: new Set(["ws"]), german: 3, english: 5, ...more });
const job = (s, more) => ({ t: "x", co: "y", ci: ["Berlin"], d: "2026-12-20", k: ["ws"], a: ["data"], s, g: 0, gw: "none", ...more });

test("German level asked in an ad", () => {
  for (const [text, level, how] of [
    ["Sehr gute Deutsch- und Englischkenntnisse in Wort und Schrift", 5, "asked"],
    ["Fließende Deutschkenntnisse (C1) sind erforderlich", 5, "asked"],
    ["You speak fluent English and German", 5, "asked"],
    ["You have a strong command of German", 5, "asked"],
    ["Dein Deutsch ist auf C2-Level", 6, "asked"],
    ["very good English and good German (at least B2)", 4, "asked"],
    ["Gute Deutschkenntnisse", 4, "asked"],
    ["German B1 is enough", 3, "asked"],
    ["Fluent English, basic German (A2)", 2, "asked"],
    ["Deutsch und Englisch auf C1-Niveau", 5, "asked"],
    ["Deutschkenntnisse sind von Vorteil", 0, "optional"],
    ["Sehr gute Deutschkenntnisse, Englisch von Vorteil", 5, "asked"],
    ["Hands-on with monthly German compliance reporting for our team in Germany", 0, "none"],
    ["Du arbeitest mit uns und unterstützt die Kollegen bei der Planung in Deutschland", 4, "implied"],
  ]) assert.deepEqual(germanNeeded(text), [level, how], text);
});

test("German asked only in the title counts too", () => assert.equal(readAd("Junior Specialist (d/f/m) - German Speaking", "You help our customers with the setup and work with the team.").g, 4));

test("German level written in a CV", () => {
  assert.equal(germanInCv("English: C1\nGerman: B1"), 3);
  assert.equal(germanInCv("Sprachen: Deutsch (B2), Englisch (C1)"), 4);
  assert.equal(germanInCv("Deutsch: Muttersprache"), 6);
  assert.equal(germanInCv("Python, SQL"), null);
  assert.equal(germanInCv("German B1, English C1"), 3);
  assert.equal(germanInCv("Languages: German, English C1"), null);
});

test("skills are whole words, in English and German", () => {
  assert.deepEqual(findSkills("Python, SQL und Docker").sort(), ["Docker", "Python", "SQL"]);
  assert.deepEqual(findSkills("JavaScript"), ["JavaScript"]);
  assert.deepEqual(findSkills("You will excel in our team, embedded in the office"), []);
  assert.deepEqual(findSkills("Python, R and SQL").sort(), ["Python", "R", "SQL"]);
  assert.deepEqual(findSkills("R&D department"), []);
  assert.deepEqual(findSkills("Qualitätsmanagement"), ["Quality management"]);
});

test("type of job: senior jobs and apprenticeships are left out", () => {
  assert.deepEqual(findKinds("Werkstudent (m/w/d) Marketing"), ["ws"]);
  assert.deepEqual(findKinds("Masterarbeit/Werkstudent KI"), ["thesis", "ws"]);
  assert.deepEqual(findKinds("Working Student to the Head of Sales"), ["ws"]);
  assert.deepEqual(findKinds("International Sales Manager"), []);
  assert.deepEqual(findKinds("Senior Engineer", ["Entry"]), []);
  assert.deepEqual(findKinds("Ausbildung Kaufleute", ["berufseinstieg"]), []);
  assert.deepEqual(["Auszubildende (m/w/d) Elektronik", "Duales Studium Informatik 2027", "Dualer Student (m/w/d)"].flatMap(t => findKinds(t, ["entry"])), []);
  assert.deepEqual(findKinds("Werkstudent (m/w/d) Aus- und Weiterbildung"), ["ws"]);
  assert.deepEqual(findKinds("Data Analyst", ["Student college"]), ["ws"]);
  assert.deepEqual(findKinds("Student (f/m/x) - AR/VR Developer"), ["ws"]);
  assert.deepEqual(findKinds("Masterthesis (f/m/x)"), ["thesis"]);
  assert.deepEqual(findKinds("Unsolicited Application - Working student"), []);
  assert.deepEqual(findKinds("Barista (Minijob)"), ["side"]);
  assert.deepEqual(findKinds("Umschulung zum Fachinformatiker mit Praktikum"), []);
});

test("career area", () => {
  assert.deepEqual(findAreas("Werkstudent Social Media"), ["mkt", "media"]);
  assert.ok(findAreas("Working Student Data Engineering").includes("data"));
  assert.deepEqual(findAreas("Werkstudent (m/w/d)", ["Marketing"]), ["mkt"]);
  assert.deepEqual(findAreas("Werkstudent (m/w/d)"), ["other"]);
  for (const [title, area] of [["Werkstudent Jura", "law"], ["Nachhilfelehrer Mathe", "edu"], ["Praktikum Architektur", "arch"], ["Werkstudent Laborant Chemie", "sci"], ["Barista", "hosp"],
    ["Aushilfe Lager", "log"], ["Praktikanten Redaktion", "media"], ["Werkstudent Buchhaltung", "fin"], ["Praktikum Psychologie", "health"], ["Werkstudent Photovoltaik", "env"], ["Werkstudent Büro", "adm"]])
    assert.ok(findAreas(title).includes(area), `${title}: ${findAreas(title)}`);
});

test("score: full marks need several matching skills, and too little German is never a good fit", () => {
  assert.equal(score(job(["Python", "SQL", "Git"]), me(["Python", "SQL", "Git"])).points, 86);
  assert.ok(score(job(["Python"]), me(["Python"])).points < 86);
  assert.equal(score(job(["Python", "SQL"]), me([])).points, 45);
  assert.equal(score(job(["Python", "SQL", "Git"], { g: 5 }), me(["Python", "SQL", "Git"])).good, false);
  assert.equal(score(job(["Python", "SQL", "Git"], { g: 4 }), me(["Python", "SQL", "Git"])).good, false);
  assert.equal(score(job(["Python", "SQL", "Git"], { g: 3 }), me(["Python", "SQL", "Git"])).good, true);
});

test("rank keeps only the chosen area and type, best first", () => {
  const list = rank([job(["Java"]), job(["Python"]), job(["Python"], { a: ["hr"] }), job(["Python"], { k: ["intern"] })], me(["Python"]));
  assert.deepEqual(list.map(r => r.job.s[0]), ["Python", "Java"]);
});

test("advice counts the jobs a new skill would really open", () => {
  const jobs = [job(["Python", "Docker"]), job(["Python", "Docker"]), job(["Python", "Rust"]), job(["Docker"], { g: 6 })], mine = me(["Python"]);
  const { next, german } = advise(rank(jobs, mine), mine);
  assert.equal(next[0].skill, "Docker");
  assert.equal(next[0].asked, 2);
  const after = me(["Python", "Docker"]), good = p => rank(jobs, p).filter(r => r.good).length;
  assert.equal(next[0].unlocks, good(after) - good(mine));
  assert.equal(german, 1);
});

test("a very long hostile text is handled quickly", () => {
  const start = Date.now();
  for (const piece of ["german ", "sehr gut ", "a1 ", "video ", "deutsch, ", "data "]) readAd("x", piece.repeat(2e5 / piece.length));
  assert.ok(Date.now() - start < 3000, `${Date.now() - start} ms`);
});

test("every learning link is https", () => Object.entries(SKILLS).forEach(([name, [, link]]) => assert.ok(!link || link.startsWith("https://"), name)));

test("jobs outside the chosen areas need two matching skills and enough German", () => {
  const far = more => job(["Python", "SQL"], { a: ["fin"], ...more });
  assert.equal(nearby([far(), far({ g: 5 }), far({ s: ["Python"] }), job(["Python", "SQL"])], me(["Python", "SQL"])).length, 1);
});

test("English level in ads and CVs", () => {
  for (const [text, level, how] of [
    ["Sehr gute Deutsch- und Englischkenntnisse in Wort und Schrift", 5, "asked"], ["Sehr gute Deutsch- und gute Englischkenntnisse", 4, "asked"], ["Deutsch C1, Englisch B2", 4, "asked"],
    ["Fließende Deutschkenntnisse, Englisch von Vorteil", 0, "optional"], ["Du arbeitest mit uns und hilfst bei der Planung", 0, "none"], ["You work with the team and help with the planning for our customers", 4, "implied"]])
    assert.deepEqual(englishNeeded(text), [level, how], text);
  assert.deepEqual([englishInCv("Deutsch: C1\nEnglisch: A2"), englishInCv("Languages: English (fluent), German B1"), englishInCv("Deutsch Muttersprache"), englishInCv("Deutsch: C1. Englisch: keine")], [2, 5, null, 0]);
});
test("other languages: asked with a level, only a plus, or just the nationality of a company", () => {
  for (const [text, found] of [["Fluent in English; Dutch, German or French are a plus.", { Dutch: 0, French: 0 }], ["Sprachkenntnisse in Spanisch, mindestens auf B2-Niveau", { Spanish: 4 }], ["Fluency in French and English", { French: 5 }],
    ["As a fast-moving Dutch scale-up we work in English.", {}], ["We visit our sites in the Czech Republic. You speak German.", {}]]) assert.deepEqual(otherLanguages(text), found, text);
  assert.deepEqual(languagesInCv("Languages: Hindi (native), English C1, French A2"), { Hindi: 6, French: 2 });
  assert.deepEqual(["Französisch", "farsi", "Tamil"].map(languageNamed), ["French", "Persian", undefined]);
});
test("a job that asks for French is a good fit only with enough French", () => {
  const ad = job(["Python", "SQL", "Git", "French"], { l: { French: 5 } }), skills = ["Python", "SQL", "Git"], fits = langs => score(ad, me(skills, { langs })).good;
  assert.deepEqual([{}, { French: 3 }, { French: 5 }].map(fits), [false, false, true]);
  assert.equal(score(job(["Python", "SQL", "Git", "French"], { l: { French: 0 } }), me(skills)).good, true);
});
test("pupils' school placements are not student jobs", () => assert.deepEqual(["Schülerpraktikum Labor", "Schnupperpraktikum"].flatMap(t => findKinds(t)), []));
test("a student without English does not get English jobs as a good fit", () => {
  assert.equal(score(job(["Python", "SQL", "Git"], { e: 4 }), me(["Python", "SQL", "Git"], { english: 1, german: 5 })).good, false);
  assert.equal(score(job(["Python", "SQL", "Git"], { g: 5, e: 0 }), me(["Python", "SQL", "Git"], { english: 1, german: 5 })).good, true);
});
test("typed job wishes find the right jobs", () => {
  const finds = (wish, title, more) => wanted(wish).test({ t: title, co: "ACME", s: [], p: [], ...more });
  assert.ok(finds("cybersecurity engineer", "Werkstudent IT-Security ISO 27001")); assert.ok(finds("AIML", "Working Student Machine Learning")); assert.ok(finds("cyber security, marketing", "Praktikum Online Marketing"));
  assert.ok(finds("Cybersecurity", "Student Assistant", { p: ["Cybersecurity"] })); assert.ok(finds("autosar", "Praktikum AUTOSAR")); assert.ok(finds("acme", "Something"));
  assert.ok(!finds("cybersecurity engineer", "Werkstudent Marketing")); assert.ok(!finds("game design unreal", "Werkstudent Marketing"));
  assert.equal(wanted("  "), null); assert.equal(wanted("student job"), null);
});

test("a city in the search says where", () => {
  const places = ["Ulm", "Neu-Ulm", "Berlin", "Frankfurt am Main", "München"], finds = (wish, city, title = "Praktikum Marketing", co = "ACME") => !!wanted(wish, places).test({ t: title, co, s: [], p: [], ci: [city] });
  for (const [wish, city] of [["Ulm", "Ulm"], ["marketing Berlin", "Berlin"], ["marketing, berlin", "Berlin"], ["marketing in Munich", "München"], ["Frankfurt", "Frankfurt am Main"], ["neu ulm", "Neu-Ulm"], ["marketing", "Ulm"]]) assert.ok(finds(wish, city), wish);
  for (const [wish, city] of [["Ulm", "Berlin"], ["Ulm", "Neu-Ulm"], ["marketing Berlin", "Ulm"], ["marketing, berlin", "Ulm"]]) assert.ok(!finds(wish, city), wish);
  assert.ok(finds("IVECO Ulm", "Ulm", "Werkstudent Vertrieb", "IVECO")); assert.ok(!finds("IVECO Ulm", "Ulm")); assert.ok(!finds("accounting Ulm", "Ulm"));
});

test("without a CV every matching job is listed, the wish in the title first", () => {
  const jobs = [job(["Python"], { t: "Analyst", p: ["Cybersecurity"], d: "2026-12-26" }), job([], { t: "Werkstudent Cybersecurity", p: [], d: "2026-12-01" }), job([], { t: "Marketing", p: [], g: 6 })];
  const open = { skills: new Set(), areas: new Set(), kinds: new Set(["ws"]), german: 6, english: 6 };
  assert.deepEqual(browse(jobs, { ...open, want: wanted("cybersecurity") }).map(r => r.job.t), ["Werkstudent Cybersecurity", "Analyst"]);
  assert.equal(browse(jobs, open).length, 3);
});

test("PySpark and Go count as skills, a degree in electrical engineering does not", () => {
  assert.deepEqual(findSkills("PySpark, dbt"), ["Spark / Databricks", "Data pipelines (ETL)"]);
  assert.ok(findSkills("Python, Go, C++").includes("Go") && findSkills("Go, Python").includes("Go"));
  assert.ok(!findSkills("We go to market fast, good to go. Python").includes("Go"));
  assert.deepEqual(findSkills("Studium der Elektrotechnik oder Informatik"), []);
  assert.ok(!findAreas("(Junior) Post-Produktion Video (m/w/d)").includes("eng") && findAreas("Werkstudent Produktion").includes("eng"));
});
