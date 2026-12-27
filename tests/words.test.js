import assert from "node:assert/strict";
import { test } from "node:test";
import { norm } from "../site/match.js";
import { cleanTitle, cvWords, groupOf, inCv } from "../site/words.js";

const AD = `Über uns
Wir sind stolz auf unsere Robotik und folgen uns auf Instagram.
Deine Aufgaben
Du unterstützt uns bei der Dokumentation und bereitest Präsentationen vor.
Das bieten wir
Kurse in Photoshop, ein Team aus der Logistik und viel Kreativität.
Dein Profil
Studium im Bereich Maschinenbau oder vergleichbar.
Sehr gute MS-Excel-Kenntnisse und erste Erfahrung mit CAD-Software (CAD).
Du hast eine strukturierte und selbständige Arbeitsweise und bist teamfähig. ${"Wir freuen uns auf dich im Team. ".repeat(8)}`;
const words = cvWords("Werkstudent Qualität (m/w/d)", AD);

test("skills are written the way the ad writes them", () => {
  assert.ok(words.includes("MS-Excel-Kenntnisse")); assert.ok(words.includes("CAD")); assert.ok(!words.includes("CAD-Software"));
});
test("tasks, field of study and way of working are found, even after the benefits", () => {
  for (const w of ["Dokumentation", "Präsentationen", "Maschinenbau", "Strukturierte Arbeitsweise", "Selbstständige Arbeitsweise", "Teamfähigkeit"]) assert.ok(words.includes(w), w);
  assert.deepEqual(["Dokumentation", "Maschinenbau", "Teamfähigkeit", "CAD"].map(groupOf), ["task", "study", "way", "skill"]);
});
test("words from the introduction and the benefits are left out", () => {
  for (const w of ["Robotik", "Instagram", "Photoshop", "Logistik", "Kreativität"]) assert.ok(!words.includes(w), w);
});
test("every word is listed once", () => assert.equal(new Set(words.map(norm)).size, words.length));
test("a word counts as in the CV only as a whole word", () => {
  const cv = norm("Digitalisierung, Excel und Teamfähigkeit. Studium Maschinenbau.");
  assert.deepEqual(["Git", "Excel", "Teamfähigkeit", "Maschinenbau", "Python"].map(w => inCv(cv, w)), [false, true, true, true, false]);
  assert.ok(inCv("c++ and c#", "C++")); assert.ok(!inCv("c++", "C"));
});
test("titles lose only the gender note", () => {
  for (const [title, clean] of [["Werkstudent Data (m/w/d)", "Werkstudent Data"], ["Intern (all genders) - Berlin", "Intern - Berlin"], ["IT-Analyst (mIwId)", "IT-Analyst"], ["(Junior) Accountant", "(Junior) Accountant"], ["Working Student (f/m/x) (German-speaking)", "Working Student (German-speaking)"], ["Praktikum m/w/d", "Praktikum"], ["Thesis (M): Reactor", "Thesis (M): Reactor"]]) assert.equal(cleanTitle(title), clean);
});
test("an empty or hostile ad is handled quickly", () => {
  assert.deepEqual(cvWords("Job", ""), []);
  const start = Date.now();
  for (const piece of ["strukturiert ", "selbstständig ", "a-", "\n", "Python ", "work "]) cvWords("x", piece.repeat(5e4 / piece.length));
  assert.ok(Date.now() - start < 3000, `${Date.now() - start} ms`);
});
