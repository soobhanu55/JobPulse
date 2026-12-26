import { AREAS, GERMAN, KINDS, SKILLS, advise, findSkills, germanInCv, nearby, rank, readAd, score, searchWords, suggestAreas } from "./match.js";
import { readCv } from "./cv.js";

const $ = id => document.getElementById(id), DAY = 864e5, PAGE = 40, KEY = "jobpulse", SAFE_LINK = /^https:\/\//;
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(k => k != null && k !== "")); return e; };
const plural = (n, one, many = one + "s") => `${n.toLocaleString("en")} ${n === 1 ? one : many}`;
const button = (text, onclick, props = {}) => el("button", { type: "button", onclick, ...props }, text);
const SAMPLE = "Student of Business Informatics. Skills: Python, SQL, Excel, Power BI, Git, data analysis, statistics, project management. English C1, German B1.";
const GROUPS = { fits: "Good fits", learn: "Learn first", near: "Nearby", german: "More German" };
const TABS = { list: "Jobs", learn: "Learn next", skills: "My skills", search: "Portals" };

let jobs = [], me = null, before = null, group = "fits", chosen = null, shown = PAGE, cvText = "";
let added = new Set(), ownAreas = false; // skills ticked by hand, and whether the student chose the areas

const picked = box => new Set([...box.querySelectorAll("input:checked")].map(i => i.value));
const tick = (box, values) => box.querySelectorAll("input").forEach(i => { i.checked = values.has(i.value); });
const store = { // some browsers block storage, and the site must work without it
  load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } },
  save(value) { try { value ? localStorage.setItem(KEY, JSON.stringify(value)) : localStorage.removeItem(KEY); } catch { /* not remembered */ } },
};
let remember = false;

const age = d => Math.round((Date.parse(new Date().toISOString().slice(0, 10)) - Date.parse(d)) / DAY);
const ago = d => { if (!d) return "no date given"; const n = age(d); return n <= 0 ? "today" : n === 1 ? "yesterday" : `${n} days ago`; };
const listed = a => a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`;
const names = (set, all, none) => set.size === Object.keys(all).length ? "All" : [...set].map(x => all[x])[0] ? `${[...set].map(x => all[x])[0]}${set.size > 1 ? ` +${set.size - 1}` : ""}` : none;

async function loadJobs() {
  const { jobs: all } = await (await fetch("jobs.json")).json(), oldest = new Date(Date.now() - 31 * DAY).toISOString().slice(0, 10);
  jobs = all.filter(j => (!j.d || j.d > oldest) && SAFE_LINK.test(j.u));
  $("stock").textContent = `${plural(jobs.length, "open job")} in Germany, ${jobs.filter(j => j.d && age(j.d) < 7).length} new this week. See what fits, what is missing and what to learn next.`;
}

function fail(message) { $("error").textContent = message; }
function labels() {
  $("areaText").textContent = names(picked($("areas")), AREAS, "From your CV");
  $("kindText").textContent = names(picked($("kinds")), KINDS, "Choose");
}
const view = tab => { document.body.dataset.tab = tab; $("tabs").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.value === tab)); };

function run(skills) {
  if (!skills.size) return fail("We found no skills we know. Please type some below."), void ($("typed").open = true);
  if (!ownAreas) tick($("areas"), suggestAreas(skills, jobs));
  const areas = picked($("areas")), kinds = picked($("kinds"));
  labels();
  if (!areas.size) return fail("Please choose a career area.");
  if (!kinds.size) return fail("Please choose a type of job.");
  if ($("german").value === "") return fail("Please choose your German level."), $("german").focus();
  fail("");
  before = me;
  me = { skills, areas, kinds, german: +$("german").value };
  shown = PAGE; chosen = null;
  if (document.body.className === "start") { document.body.className = "app"; $("app").hidden = false; view("list"); }
  render(true);
  $("headline").focus({ preventScroll: true });
}

const germanText = r => r.job.gw === "none" ? "No German asked, the ad is in English" : r.job.gw === "optional" ? "German is a plus, not a must"
  : `${r.job.gw === "implied" ? `The ad is in German, so about ${GERMAN[r.job.g]} is likely needed` : `German ${GERMAN[r.job.g]} asked`}${r.short > 0 ? `, you have ${GERMAN[me.german]}` : ""}`;
const verdict = r => r.good ? "Good fit" : r.short > 1 ? "For later" : r.short === 1 ? "One level away" : !r.miss.length ? "Possible" : r.points >= 45 ? "Learn first" : "Weak fit";
const tags = (label, list, className) => list.length ? el("div", {}, el("h3", {}, label), el("p", { className: "tags" }, ...list.map(s => el("span", { className }, s)))) : null;

function gap(r) { // what stands between the student and this job, in one sentence
  if (r.good || !r.miss.length) return null;
  const enough = score(r.job, { ...me, areas: new Set(r.job.a), skills: new Set([...me.skills, ...r.miss]) }).good, some = r.miss.slice(0, 4), rest = r.miss.length - some.length;
  return el("p", {}, `You don't have ${rest ? `${some.join(", ")} and ${rest} more` : listed(some)} yet. ${enough ? "With this, the job would be a good fit." : "Learning this would bring you closer."}`);
}

const facts = r => [
  tags("You have", r.have, "have"), tags(r.good ? "Also asked" : "Missing", r.miss, "miss"), gap(r),
  r.job.s.length ? null : el("p", {}, "This ad names no skills we know, so read it closely."),
  el("p", { className: r.job.g ? "" : "strong" }, `${germanText(r)}.`),
  r.job.m ? el("p", {}, "The ad mentions a mandatory internship. Check that your degree includes one.") : null,
].filter(Boolean);

function showJob(r, open) {
  chosen = r?.job.u ?? null;
  $("list").querySelectorAll("button").forEach(b => b.setAttribute("aria-current", b.value === chosen));
  $("job").replaceChildren(...(!r ? [el("p", { className: "empty" }, "Choose a job to see why it fits.")] : [
    button("Back to the list", () => view("list"), { className: "back" }),
    el("div", { className: `verdict${r.good ? " good" : ""}` }, el("b", {}, r.points), el("span", {}, verdict(r))),
    el("h2", {}, r.job.t),
    el("p", { className: "meta" }, [r.job.co, r.job.ci.slice(0, 4).join(", "), r.job.k.map(k => KINDS[k]).join(", "), r.job.d ? `posted ${ago(r.job.d)}` : "open now, no date given"].join(" · ")),
    el("a", { className: "main", href: r.job.u, target: "_blank", rel: "noopener noreferrer" }, "Open the job"),
    ...facts(r),
    el("dl", { className: "parts" }, ...[["Skills", 55], ["Career area", 30], ["German", 15]].flatMap(([name, max], i) =>
      [el("dt", {}, name), el("dd", {}, el("meter", { max, value: r.parts[i], ariaLabel: name }), ` ${r.parts[i]} of ${max}`)])),
  ]));
  $("job").scrollTop = 0;
  if (open) { view("job"); $("job").focus({ preventScroll: true }); }
}

function render(fresh) {
  const all = rank(jobs, me), near = nearby(jobs, me), tips = advise(all, me);
  const city = $("city").value, cities = [...new Set([...all, ...near].flatMap(r => r.job.ci))].sort((a, b) => a.localeCompare(b, "de"));
  $("city").replaceChildren(el("option", { value: "" }, "Anywhere"), ...cities.map(c => el("option", {}, c)));
  $("city").value = cities.includes(city) ? city : "";
  const pass = r => (!$("since").value || (r.job.d && age(r.job.d) < +$("since").value)) && (!$("city").value || r.job.ci.includes($("city").value)) && (!$("noGerman").checked || !r.job.g);
  const list = all.filter(pass), sets = { fits: list.filter(r => r.good), learn: list.filter(r => !r.good && r.short <= 0), near: near.filter(pass),
    german: list.filter(r => r.short > 0).sort((x, y) => x.short - y.short || y.points - x.points) };
  if (fresh || !sets[group].length) group = Object.keys(GROUPS).find(g => sets[g].length) ?? "fits";

  $("headline").textContent = `${plural(sets.fits.length, "good fit")} found`;
  $("groups").replaceChildren(...Object.entries(GROUPS).map(([key, name]) => { const b = button("", () => { group = key; shown = PAGE; chosen = null; render(); }, { disabled: !sets[key].length }); b.append(el("b", {}, sets[key].length), name); b.setAttribute("aria-pressed", group === key); return b; }));
  const gained = before && news(all);
  $("hint").textContent = !all.length ? "No job of this type in your area right now. Try another area, or the searches under Portals."
    : gained || { fits: me.german < 4 ? `${plural(jobs.filter(j => j.g > 0).length, "job")} of ${jobs.length.toLocaleString("en")} ask for German. These fit you now.` : "Your German and most of your skills fit. Apply to these first.",
      learn: "Your German is enough. Some skills are missing, or the ad names none.", near: "Outside your areas, but they ask for skills you have.", german: "The first ones are only one level away. You can still try." }[group];

  const rows = sets[group];
  $("list").replaceChildren(...rows.slice(0, shown).map(r => { const b = button("", () => showJob(r, true), { value: r.job.u, className: r.good ? "good" : "" });
    b.append(el("i", {}, r.points), el("span", {}, el("strong", {}, r.job.t), el("small", {}, `${r.job.co} · ${r.job.ci[0]} · ${ago(r.job.d)}`))); return el("li", {}, b); }),
    ...(rows.length > shown ? [el("li", {}, button("Show more", () => { shown += PAGE; render(); }, { className: "more" }))] : []));
  if (fresh) $("list").scrollTop = 0;
  showJob(rows.find(r => r.job.u === chosen) ?? rows[0]);
  showLearn(tips, all); showSkills(tips); showSearch(all);
  if (remember) store.save({ skills: [...me.skills], areas: [...me.areas], kinds: [...me.kinds], german: me.german });
}

function news(all) { // after an updated CV
  const fresh = [...me.skills].filter(s => !before.skills.has(s)), more = me.german > before.german ? [`German ${GERMAN[me.german]}`] : [];
  if (!fresh.length && !more.length) return "";
  return `New: ${[...fresh, ...more].join(", ")}. Good fits went from ${rank(jobs, before).filter(r => r.good).length} to ${all.filter(r => r.good).length}.`;
}

function showLearn({ next, later, open, german }, all) {
  const box = next.map(x => el("li", {}, el("b", {}, x.skill), el("span", {}, `Asked in ${x.asked} of ${plural(open, "job")}.${x.unlocks ? ` Gives you ${plural(x.unlocks, "more good fit")}.` : ""}`),
    x.link ? el("a", { href: x.link, target: "_blank", rel: "noopener noreferrer" }, "Start learning") : ""));
  if (german) {
    const fits = all.filter(r => r.good).length, gain = level => rank(jobs, { ...me, german: level }).filter(r => r.good).length - fits, better = [1, 2, 3, 4, 5, 6].find(l => l > me.german && gain(l) > 0);
    box.push(el("li", {}, el("b", {}, better ? `German ${GERMAN[better]}` : "German"), el("span", {}, better ? `Gives you ${plural(gain(better), "more good fit")}.` : `Opens more of the ${plural(german, "job")} that ask for it.`)));
  }
  $("learn").replaceChildren(el("h2", {}, "Learn next"), box.length ? el("ol", {}, ...box) : el("p", {}, "You cover most of what these ads ask for."),
    ...(open >= 15 && later.length ? [el("p", {}, el("b", {}, "Can wait: "), `${later.join(", ")}.`)] : []), ...(open && open < 15 ? [el("p", {}, `Based on only ${plural(open, "job")}, so take it as a hint.`)] : []));
}

function showSkills({ more }) {
  const flip = (s, on) => button(`${s} ${on ? "×" : "+"}`, () => { const skills = new Set(me.skills); for (const set of [skills, added]) on ? set.delete(s) : set.add(s); before = null; me = { ...me, skills }; render(); }, { className: on ? "have" : "add", ariaLabel: `${on ? "Remove" : "Add"} ${s}` });
  $("skills").replaceChildren(el("h2", {}, "My skills"), el("div", { className: "tags" }, ...[...me.skills].sort().map(s => flip(s, true))),
    ...(more.length ? [el("h3", {}, "Do you also know these?"), el("div", { className: "tags" }, ...more.map(s => flip(s, false))), el("p", {}, "Only add what you could talk about in an interview.")] : []),
    el("label", { className: "keep" }, el("input", { type: "checkbox", checked: remember, onchange: e => { remember = e.target.checked; store.save(null); render(); } }), "Remember my skills on this device"));
}

async function copy(b, text) {
  try { await navigator.clipboard.writeText(text); } catch { return; }
  const label = b.textContent;
  b.textContent = "Copied";
  setTimeout(() => { b.textContent = label; }, 1500);
}

function showSearch(all) {
  $("search").replaceChildren(el("h2", {}, "Search other portals"), el("p", {}, "Click to copy, then paste into LinkedIn, Indeed, StepStone or your university's job board."),
    el("div", { className: "tags" }, ...searchWords(me, all).map(w => { const b = button(w, () => copy(b, w), { className: "add" }); return b; })),
    ...(me.german < 4 ? [el("p", {}, "The words are in English because English titles usually need less German.")] : []), button("Check an ad you found", () => $("check").showModal(), { className: "line" }));
}

async function takeFile(file) {
  if (!file) return;
  fail("");
  $("fileName").textContent = "Reading your CV…";
  $("go").disabled = true;
  try {
    cvText = await readCv(file);
    $("fileName").textContent = file.name;
    const level = germanInCv(cvText);
    if (level !== null) $("german").value = level;
  } catch (e) {
    cvText = "";
    $("fileName").textContent = "Drop your CV here";
    $("typed").open = true;
    fail(e.message);
  }
  $("go").disabled = false;
  $("file").value = ""; // so the same file can be chosen again after an edit
  if (cvText) $("form").requestSubmit(); // the results appear at once
}

$("form").onsubmit = e => {
  e.preventDefault();
  const text = `${cvText}\n${$("skillsText").value}`;
  if (!text.trim() && !added.size) return fail("Please drop your CV or type your skills.");
  run(new Set([...findSkills(text), ...added]));
};
$("form").onchange = e => { // in the results, every setting works at once
  if (e.target === $("file")) return takeFile(e.target.files[0]);
  if ($("areas").contains(e.target)) ownAreas = true;
  labels();
  if (me && e.target !== $("skillsText")) { const { skills } = me; run(skills); before = null; }
};
$("allAreas").onclick = () => { const all = picked($("areas")).size === Object.keys(AREAS).length; tick($("areas"), new Set(all ? [] : Object.keys(AREAS))); ownAreas = true; labels(); if (me && !all) run(me.skills); };
for (const type of ["dragover", "dragleave", "drop"]) document.addEventListener(type, e => { // the whole page takes the CV
  e.preventDefault();
  $("drop").classList.toggle("over", type === "dragover");
  if (type === "drop") takeFile(e.dataTransfer.files[0]);
});
document.addEventListener("click", e => document.querySelectorAll("details.pick[open]").forEach(d => { if (!d.contains(e.target)) d.open = false; }));
document.addEventListener("keydown", e => { if (e.key === "Escape") document.querySelectorAll("details.pick[open]").forEach(d => { d.open = false; d.firstElementChild.focus(); }); });
$("sample").onclick = () => { cvText = SAMPLE; $("fileName").textContent = "Sample CV"; $("german").value = germanInCv(SAMPLE); run(new Set(findSkills(SAMPLE))); };
$("city").onchange = $("noGerman").onchange = $("since").onchange = () => { shown = PAGE; chosen = null; render(); };
$("share").onclick = async () => {
  const url = location.origin + location.pathname, text = me ? `${plural(rank(jobs, me).filter(r => r.good).length, "student job")} in Germany fit my profile right now. Check yours, it is free:` : "Find student jobs in Germany that fit your CV. Free, no account:";
  try { if (navigator.share) return await navigator.share({ text, url }); await copy($("share"), `${text} ${url}`); } catch { /* closed by the student */ }
};
$("openCheck").onclick = () => $("check").showModal();
$("adGo").onclick = () => {
  const text = $("adText").value, out = $("adResult");
  if (!me) return out.replaceChildren(el("p", {}, "Please add your CV first, so we know your skills."));
  if (text.trim().length < 100) return out.replaceChildren(el("p", {}, "Please paste the full text of the ad."));
  const job = readAd($("adTitle").value, text), known = job.a[0] !== "other", r = score(known ? job : { ...job, a: [...me.areas] }, me);
  out.replaceChildren(el("div", { className: `verdict${r.good ? " good" : ""}` }, el("b", {}, r.points), el("span", {}, verdict(r))), ...facts(r),
    known && !job.a.some(a => me.areas.has(a)) ? el("p", {}, `This looks like ${job.a.map(a => AREAS[a]).join(", ")}, which you did not choose.`) : "");
};

for (const [box, options] of [[$("areas"), AREAS], [$("kinds"), KINDS]]) box.append(...Object.entries(options).map(([value, text]) => el("label", { className: "chip" }, el("input", { type: "checkbox", value }), el("span", {}, text))));
tick($("kinds"), new Set(["ws", "intern"]));
$("german").append(el("option", { value: "" }, "Choose"), ...GERMAN.map((text, value) => el("option", { value }, text)));
$("tabs").append(...Object.entries(TABS).map(([value, name]) => button(name, () => view(value), { value })));
labels();
try {
  await loadJobs();
  const saved = store.load();
  if (saved) {
    remember = ownAreas = true;
    tick($("areas"), new Set(saved.areas)); tick($("kinds"), new Set(saved.kinds)); $("german").value = saved.german;
    added = new Set(saved.skills.filter(s => Object.hasOwn(SKILLS, s)));
    $("fileName").textContent = "Update your CV";
    run(new Set(added));
  }
} catch { fail("The job list could not be loaded. Please reload the page."); }
