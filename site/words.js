/*! JobPulse, © 2026 Bhanu Prakash. All rights reserved. */
// The words of an ad that belong in a CV for it: skills exactly as the ad writes them, and its usual tasks, fields of study and ways of working.
// Used by collect.js for the job list and by the website for pasted ads.
import { SKILLS, norm } from "./match.js";

const list = text => text.split(",").map(t => t.trim());
const TASKS = list(`Datenauswertung, Datenaufbereitung, Dokumentation, Recherche, Literaturrecherche, Marktrecherche, Projektarbeit, Projektkoordination, Projektplanung, Automatisierung,
  Softwareentwicklung, Webentwicklung, App-Entwicklung, Programmierung, Programmierkenntnisse, Softwaretests, Testautomatisierung, Fehleranalyse, Anforderungsanalyse, Anforderungsmanagement, IT-Support, IT-Sicherheit, Digitalisierungsprojekte,
  Simulation, Modellierung, Konstruktion, Versuchsaufbau, Versuchsdurchführung, Messtechnik, Regelungstechnik, Fertigungstechnik, Werkstofftechnik, Prüfstand, Produktentwicklung, Produktmanagement, Qualitätssicherung, Arbeitsvorbereitung, Bauleitung, Ausschreibung,
  Künstliche Intelligenz, Robotik, Sensorik, Leistungselektronik, Halbleiter, Batterietechnik, Wasserstoff, Photovoltaik, Erneuerbare Energien,
  Reporting, Kennzahlen, Monatsabschluss, Jahresabschluss, Rechnungsprüfung, Steuererklärungen, Budgetplanung, Wirtschaftsprüfung, Risikomanagement, Lieferantenmanagement, Logistik, Einkauf, Vertrieb, Kundenakquise,
  Personalentwicklung, Bewerbungsgespräche, Employer Branding, Eventorganisation, Öffentlichkeitsarbeit, Pressearbeit, Kampagnen, Redaktionsplan, Bildbearbeitung, Grafikdesign, Übersetzungen, Präsentationen, Protokollführung,
  data processing, data visualization, data visualisation, documentation, literature review, market research, competitor analysis, software development, web development, software testing, test automation, debugging, code reviews, requirements engineering, IT support, IT security, prototyping,
  automation, modelling, modeling, mechanical design, experiments, measurement, product development, product management, quality assurance, artificial intelligence, robotics, sensors, power electronics, semiconductors, battery technology, renewable energy,
  dashboards, KPIs, forecasting, budgeting, due diligence, risk management, supplier management, business development, go-to-market, stakeholder management, change management, onboarding of new, employer branding, community management, campaigns, public relations, graphic design, presentations`);
const STUDY = list(`Informatik, Wirtschaftsinformatik, Medieninformatik, Ingenieurwesen, Ingenieurwissenschaften, Wirtschaftsingenieurwesen, Maschinenbau, Elektrotechnik, Mechatronik, Fahrzeugtechnik, Verfahrenstechnik, Energietechnik, Luft- und Raumfahrttechnik, Informationstechnik, Produktionstechnik, Materialwissenschaften, Werkstoffwissenschaften,
  Bauingenieurwesen, Architektur, Physik, Mathematik, Statistik, Chemie, Biologie, Biotechnologie, Medizintechnik, Naturwissenschaften, Betriebswirtschaftslehre, BWL, Betriebswirtschaft, Wirtschaftswissenschaften, Volkswirtschaftslehre, Wirtschaftsrecht, Rechtswissenschaften, Psychologie, Sozialwissenschaften, Kommunikationswissenschaften, Medienwissenschaften, Geisteswissenschaften, Geographie, Umweltwissenschaften, Pädagogik, Soziale Arbeit, Germanistik,
  Computer Science, Data Science, Business Informatics, Information Systems, Software Engineering, Mechanical Engineering, Electrical Engineering, Industrial Engineering, Aerospace Engineering, Chemical Engineering, Civil Engineering, Materials Science, Mathematics, Physics, Statistics, Chemistry, Biology, Biotechnology, Business Administration, Economics, Psychology, Social Sciences, Communication Studies`);
// Ads bend these ("strukturierte und selbstständige Arbeitsweise"), so each has its own rule and is written the way a CV would.
const WAYS = {
  "Teamfähigkeit": /teamfaehig/, "Teamgeist": /teamgeist/, "Teamplayer": /teamplayer/, "Kommunikationsstärke": /kommunikationsst/, "Kommunikationsfähigkeit": /kommunikationsf|kommunikative faehig/, "Eigeninitiative": /eigeninitiativ/, "Zuverlässigkeit": /zuverlaessig(?!e daten)/,
  "Selbstständige Arbeitsweise": /selbst(st)?aendig\w*[^.]{0,40}(arbeit|denk)|(arbeite\w*|arbeitsweise)[^.]{0,25}selbst(st)?aendig/, "Strukturierte Arbeitsweise": /strukturiert\w*[^.]{0,45}arbeit|(arbeite\w*|arbeitsweise)[^.]{0,25}strukturiert/, "Eigenständige Arbeitsweise": /eigenstaendig\w*[^.]{0,30}arbeit/, "Eigenverantwortliches Arbeiten": /eigenverantwort\w*[^.]{0,25}arbeit/,
  "Analytisches Denken": /analytisch\w*[^.]{0,30}(denk|faehig|verstaend|geschick)/, "Sorgfältige Arbeitsweise": /sorgfaeltig\w*[^.]{0,30}arbeit|\bsorgfalt/, "Verantwortungsbewusstsein": /verantwortungsbewusst/, "Schnelle Auffassungsgabe": /auffassungsgabe/, "Organisationstalent": /organisationstalent|organisationsgeschick|organisatorisch\w* (geschick|talent)/, "Lernbereitschaft": /lernbereit/, "Kreativität": /\bkreativitaet/, "Technisches Verständnis": /technisch\w* verstaendnis/,
  "Teamwork": /\bteam ?work\b/, "Team player": /\bteam[ -]player\b/, "Communication skills": /communicat\w+( and \w+)? skills|strong communicator/, "Analytical skills": /analytical (and [\w-]+ )?(skill|think|mind|abilit)/, "Problem-solving": /problem.solving|problem.solver/, "Attention to detail": /attention to detail|detail.oriented/, "Independent work": /work\w* independent|independent\w* work|self.starter/,
  "Creativity": /\bcreativity/, "Proactive": /\bproactiv/, "Structured way of working": /structured[^.]{0,30}(work|approach|manner|think)/, "Hands-on mentality": /hands.on (mentality|mindset|attitude|approach)/, "Ownership": /(take|sense of|full) ownership/, "Reliable": /\breliab(le|ility)\b[^.]{0,30}(work|person|team|way)|you are[^.]{0,40}reliable/, "Self-motivated": /self.motivat/, "Critical thinking": /critical think/, "Curiosity": /\bcuriosity|you are[^.]{0,40}curious/, "Organisational skills": /organi[sz]ational skills|well.organi[sz]ed/,
};
// "Physik" also finds "Physikstudium", but not "Metaphysik".
const rule = w => new RegExp(`\\b${norm(w).replace(/[.*+?^$()[\]{}|\\]/g, "\\$&")}(?=s?\\b|studi|kenntnis)`);
const rules = words => Object.fromEntries(words.map(w => [w, rule(w)]));
const GROUPS = { task: rules(TASKS), study: rules(STUDY), way: WAYS };
export const groupOf = word => Object.keys(GROUPS).find(g => Object.hasOwn(GROUPS[g], word)) ?? "skill";

// The parts that describe the job and the person. The company's introduction and its benefits are full of words nobody is asked for.
const ASKS = /aufgaben|taetigkeit|was (du|sie|dich|erwartet)|(du|sie) (machst|machen|bringst|bringen)|(das|hier) (machst|bringst|erwartet|sorgst|sorgen)|hiermit bring|auf dich zu|dein beitrag|deine? (rolle|mission|profil)|ihr profil|^profil|voraussetzung|anforderung|qualifikation|your (task|role|mission|profile|responsib|qualif|skills)|what (you|to expect)|you (bring|will)|responsibilit|requirement|^tasks|the role|who you are|about you/;
const OFFERS = /bieten|bereithalten|unser angebot|benefits|vorteile|(what )?we offer|why (join|us|you)|warum wir|perks|what.s in it|informationen|ueber uns|about us|kontakt|contact|bewerbung|application|how to apply/;
function core(text) {
  let part = "intro";
  const kept = text.split("\n").filter(l => {
    if (l.length < 70) part = OFFERS.test(l) ? "offer" : ASKS.test(l) ? "job" : part;
    return part === "job";
  }).join("\n");
  return kept.length > 300 ? kept : text;
}

// norm() changes the length of a text ("ä" becomes "ae"), so every letter remembers where it came from.
function traced(text) {
  let plain = "";
  const from = [];
  for (let i = 0; i < text.length; i++) for (const c of norm(text[i])) if (c !== " " || plain.at(-1) !== " ") { plain += c; from.push(i); }
  return { plain, from };
}

const ENDINGS = { "large language": "Large Language Models", "adobe creative": "Adobe Creative Cloud", "data analy": "data analysis", "statistical": "statistics" }; // rules that stop in the middle of a term
const LETTER = /[\p{L}\p{N}+#]/u;
function whole(text, start, end) { // the full word around a hit: "Excel" in "MS-Excel-Kenntnisse"
  const inWord = i => LETTER.test(text[i] ?? "") || (text[i] === "-" && LETTER.test(text[i - 1] ?? "") && LETTER.test(text[i + 1] ?? ""));
  let a = start, b = end;
  while (inWord(a - 1)) a--;
  while (inWord(b)) b++;
  return (b - a > 40 ? text.slice(start, end) : text.slice(a, b)).replace(/\s+/g, " ").trim();
}

const stem = word => norm(word).split(/[^a-z0-9+#]+/).map(w => w.length > 5 ? w.replace(/(e[nmrs]?|n|s)$/, "") : w).join(""); // "klinischen Studie" is "Klinische Studien"

export function cvWords(title, text) {
  const ad = `${title}\n${text}`.normalize("NFC"), { plain, from } = traced(ad), middle = `${norm(title)}\n${core(norm(text))}`, seen = new Set(), out = [];
  const add = word => { const key = stem(word); if (key.length > 1 && ![...seen].some(s => s === key || (key.length > 5 && s.includes(key)))) { seen.add(key); out.push(word); } };
  const longer = (word, all) => all.some(w => w !== word && norm(word).startsWith(norm(w)) && /^(-.*|e?[sn]|kenntnis.*)$/.test(norm(word).slice(norm(w).length))); // "CAD-Software" next to "CAD"
  for (const [pattern] of Object.values(SKILLS)) {
    const hits = [...new Set([...plain.matchAll(new RegExp(pattern.source, "g"))].slice(0, 40).map(m => whole(ad, from[m.index], from[m.index + m[0].length - 1] + 1)))]
      .filter(w => middle.includes(norm(w)) && !/arbeitsumfeld|^redaktionell\w*$/i.test(w));
    if (out.length < 14) hits.filter(w => !longer(w, hits)).slice(0, 3).forEach(w => add(ENDINGS[norm(w)] ?? w));
  }
  for (const [group, max] of [["task", 6], ["study", 4], ["way", 5]]) Object.keys(GROUPS[group]).filter(w => GROUPS[group][w].test(middle)).slice(0, max).forEach(add);
  return out;
}

// Is this word in the CV? "Git" must not be found in "digital".
export function inCv(cv, word) {
  const own = Object.values(GROUPS).find(g => Object.hasOwn(g, word))?.[word], w = norm(word).replace(/[.*+?^$()[\]{}|\\]/g, "\\$&");
  return own ? own.test(cv) : new RegExp(`(^|[^a-z0-9])${w}${w.length < 5 ? "($|[^a-z0-9+#])" : ""}`).test(cv);
}

// The title without "(m/w/d)", so it can stand at the top of a CV.
export const cleanTitle = title => title.replace(/[([]\s*(all genders?|gn|mensch|[mwfd]([il][mwfdx]){2}|[a-zäöü*]\s*([/|,*]\s*[a-zäöü*]+\s*){1,4})\s*[)\]]/gi, "").replace(/\s[-–|]?\s*\b[mwfd]\s*\/\s*[mwfd]\s*(\/\s*[mwfdx]\s*)?\b/gi, "").replace(/\s{2,}/g, " ").replace(/[\s,|–-]+$/, "").trim();
