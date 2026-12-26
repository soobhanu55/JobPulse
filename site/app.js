import { AREAS, GERMAN, KINDS, SKILLS, advise, findSkills, germanInCv, nearby, rank, readAd, score, searchWords } from "./match.js";
import { readCv } from "./cv.js";

const $ = id => document.getElementById(id), DAY = 864e5, PAGE = 6, KEY = "jobpulse";
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(k => k != null && k !== "")); return e; };
const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;
const SAMPLE = "Student of Business Informatics. Skills: Python, SQL, Excel, Power BI, Git, data analysis, statistics, project management. English C1, German B1.";

let jobs = [], extra = [], me = null, before = null, added = new Set(), cvText = "", day = "", shown = {}, germanOpen = null; // added: skills the student ticked by hand

const chips = (box, options) => box.append(...Object.entries(options).map(([value, text]) =>
  el("label", { className: "chip" }, el("input", { type: "checkbox", value }), el("span", {}, text))));
const picked = box => new Set([...box.querySelectorAll("input:checked")].map(i => i.value));
const tick = (box, values) => box.querySelectorAll("input").forEach(i => { i.checked = values.has(i.value); });
const store = { // some browsers block storage, and the site must work without it
  load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } },
  save(value) { try { value ? localStorage.setItem(KEY, JSON.stringify(value)) : localStorage.removeItem(KEY); } catch { /* not remembered */ } },
};

async function loadExtra(oldest) { // Adzuna only sends a short piece of each ad, so these jobs stay out of the scores and the advice
  try {
    const known = new Set(jobs.map(j => `${j.co}|${j.t}`.toLowerCase()));
    extra = (await (await fetch("adzuna.json")).json()).filter(j => j.d > oldest && /^https:\/\/www\.adzuna\.de\//.test(j.u) && !known.has(`${j.co}|${j.t}`.toLowerCase()));
  } catch { extra = []; }
  $("adzunaCredit").hidden = !extra.length;
}

async function loadJobs() {
  const { updated, jobs: all } = await (await fetch("jobs.json")).json();
  const oldest = new Date(Date.now() - 7 * DAY).toISOString().slice(0, 10);
  jobs = all.filter(j => j.d > oldest && j.u.startsWith("https://www.arbeitnow.com/"));
  await loadExtra(oldest);
  $("stock").textContent = `${plural(jobs.length, "job")} posted in the last 7 days. Updated ${new Date(updated).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}.`;
}

function fail(message) { $("error").textContent = message; if (message) $("error").scrollIntoView({ block: "center" }); }

function run(skills) {
  const next = { skills, areas: picked($("areas")), kinds: picked($("kinds")), german: +$("german").value };
  if (!next.areas.size) return fail("Please choose at least one career area.");
  if (!next.kinds.size) return fail("Please choose at least one type of job.");
  fail("");
  before = me;
  me = next;
  day = ""; shown = {}; germanOpen = null; $("city").value = ""; $("noGerman").checked = false;
  render();
  $("results").hidden = false;
  $("headline").focus({ preventScroll: true });
  $("results").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

const germanText = r => r.job.gw === "none" ? "No German asked" : r.job.gw === "optional" ? "German is a plus, not a must"
  : `${r.job.gw === "implied" ? `Ad is in German, so about ${GERMAN[r.job.g]} is likely needed` : `German ${GERMAN[r.job.g]} asked`}${r.short > 0 ? `, you have ${GERMAN[me.german]}` : ""}`;

const tags = (label, list, className) => list.length ? el("p", { className: "tags" }, `${label} `, ...list.flatMap(s => [el("span", { className }, s), " "])) : null;

const verdict = r => r.good ? "Good fit" : r.short > 1 ? "Needs more German" : r.short === 1 ? "One German level short" : !r.job.s.length ? "Possible" : r.points >= 45 ? "Learn first" : "Weak fit";

const listed = a => a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`;
function gap(r) { // what stands between the student and this job, in one sentence
  if (r.good || !r.miss.length) return null;
  const enough = score(r.job, { ...me, areas: new Set(r.job.a), skills: new Set([...me.skills, ...r.miss]) }).good, some = r.miss.slice(0, 4), rest = r.miss.length - some.length;
  return el("p", { className: "warn" }, `You don't have ${rest ? `${some.join(", ")} and ${rest} more` : listed(some)} yet. ${r.short > 0 ? "German comes first here." : enough ? "With this, the job would be a good fit." : "Learning this would bring you closer."}`);
}

const reasons = r => [
  tags("You have", r.have, "have"), r.good ? tags("Also asked", r.miss, "miss") : gap(r),
  r.job.s.length ? null : el("p", { className: "quiet" }, "This ad names no skills we know, so read it closely."),
  el("p", { className: r.short > 0 ? "warn" : "quiet" }, germanText(r)),
  r.job.m ? el("p", { className: "warn" }, "This ad mentions a mandatory internship. Check that your degree includes one.") : null,
].filter(Boolean);

const ago = d => { const n = Math.round((Date.parse(new Date().toISOString().slice(0, 10)) - Date.parse(d)) / DAY); return n <= 0 ? "today" : n === 1 ? "yesterday" : `${n} days ago`; };

const card = r => el("li", { className: r.good ? "job good" : "job" },
  el("div", { className: "score" }, el("b", {}, r.points), el("span", {}, verdict(r))),
  el("div", {},
    el("h4", {}, el("a", { href: r.job.u, target: "_blank", rel: "noopener noreferrer" }, r.job.t)),
    el("p", { className: "meta" }, [r.job.co, r.job.ci.slice(0, 3).join(", "), r.job.k.map(k => KINDS[k]).join(", "), `posted ${ago(r.job.d)}`].join(" · ")),
    ...reasons(r)));

const moreButton = (key, total) => total > (shown[key] ?? PAGE) ? el("button", { type: "button", onclick: () => { shown[key] = (shown[key] ?? PAGE) + 2 * PAGE; render(); } }, "Show more") : null;

function group(key, title, hint, list, open) {
  if (!list.length) return null;
  const head = el("h3", {}, `${title} `, el("span", { className: "count" }, list.length));
  const body = [el("p", { className: "quiet" }, hint), el("ol", {}, ...list.slice(0, shown[key] ?? PAGE).map(card)), moreButton(key, list.length)].filter(Boolean);
  if (open === undefined) return el("section", { className: "group" }, head, ...body);
  const box = el("details", { className: "group", open }, el("summary", {}, head), ...body);
  box.ontoggle = () => { germanOpen = box.open; };
  return box;
}

function adzuna() {
  if (day || $("city").value || $("noGerman").checked) return null; // the short texts do not tell us enough to filter
  const list = extra.filter(j => j.k.some(k => me.kinds.has(k)) && j.a.some(a => me.areas.has(a)) && j.g <= me.german)
    .map(j => ({ j, have: j.s.filter(s => me.skills.has(s)) })).sort((x, y) => y.have.length - x.have.length || (x.j.d < y.j.d ? 1 : -1));
  return list.length ? el("section", { className: "group" }, el("h3", {}, "More jobs from Adzuna"),
    el("p", { className: "quiet" }, "We only get a short piece of these ads, so there is no score. Open the ad to check the skills and the German level."),
    el("ol", {}, ...list.slice(0, shown.adzuna ?? PAGE).map(({ j, have }) => el("li", { className: "job short" },
      el("a", { className: "adzuna", href: "https://www.adzuna.de", target: "_blank", rel: "noopener noreferrer" }, "Adzuna"),
      el("div", {}, el("h4", {}, el("a", { href: j.u, target: "_blank", rel: "noopener noreferrer" }, j.t)),
        el("p", { className: "meta" }, [j.co, j.c, j.k.map(k => KINDS[k]).join(", "), `posted ${ago(j.d)}`].filter(Boolean).join(" · ")), ...[tags("You have", have, "have")].filter(Boolean))))),
    ...[moreButton("adzuna", list.length)].filter(Boolean)) : null;
}

async function copy(button, text) {
  try { await navigator.clipboard.writeText(text); } catch { return; }
  const label = button.textContent;
  button.textContent = "Copied";
  setTimeout(() => { button.textContent = label; }, 1500);
}

function showSearch(all) {
  $("search").replaceChildren(el("h2", {}, "Search other portals too"),
    el("p", {}, "Copy a search and paste it into LinkedIn, Indeed, StepStone or your university's job board. Set the date filter to the last week."),
    el("div", { className: "pills" }, ...searchWords(me, all).map(w => { const b = el("button", { type: "button", className: "add" }, w); b.onclick = () => copy(b, w); return b; })),
    el("p", {}, "Found an ad you like? ", el("a", { href: "#check" }, "Paste it here"), " to see how well it fits you."));
}

function render() {
  const all = rank(jobs, me), good = all.filter(r => r.good), tips = advise(all, me);
  $("headline").replaceChildren(el("mark", {}, plural(good.length, "good fit")), ` among ${plural(all.length, "job")} this week`);
  showChange(good.length);
  $("note").textContent = !all.length ? "No job of this type was posted in your area this week. Try another area or type of job, or come back in a few days."
    : good.length < 5 ? "Few jobs fit you fully right now. Check your skills list first, because a skill that is missing from your CV cannot count. Then look at the jobs where you only need to learn a little." : "";
  showLearn(tips, all);
  showSkills(tips);

  const today = Date.now(), days = [6, 5, 4, 3, 2, 1, 0].map(n => new Date(today - n * DAY).toISOString().slice(0, 10));
  const most = Math.max(1, ...days.map(d => all.filter(r => r.job.d === d).length));
  $("week").replaceChildren(...days.map(d => {
    const n = all.filter(r => r.job.d === d).length, bar = el("i");
    bar.style.height = `${Math.round(n / most * 36) + 2}px`;
    const b = el("button", { type: "button", onclick: () => { day = day === d ? "" : d; shown = {}; render(); } }, bar, el("b", {}, n), el("span", {}, new Date(d).toLocaleDateString("en-GB", { weekday: "short" })));
    b.setAttribute("aria-pressed", day === d);
    return b;
  }));

  const near = nearby(jobs, me), city = $("city").value, cities = [...new Set([...all, ...near].flatMap(r => r.job.ci))].sort((a, b) => a.localeCompare(b, "de"));
  $("city").replaceChildren(el("option", { value: "" }, "Anywhere in Germany"), ...cities.map(c => el("option", {}, c)));
  $("city").value = cities.includes(city) ? city : "";
  const pass = r => (!day || r.job.d === day) && (!$("city").value || r.job.ci.includes($("city").value)) && (!$("noGerman").checked || !r.job.g);
  const list = all.filter(pass), learn = list.filter(r => !r.good && r.short <= 0), german = list.filter(r => r.short > 0), fits = list.filter(r => r.good), others = near.filter(pass);
  $("list").replaceChildren(...[
    group("fits", "Good fits", "You meet the German level and most of the skills. Apply to these first.", fits),
    group("learn", "Learn a little first", "Your German is enough. These ads ask for skills you don't have yet, or name none at all.", learn),
    group("near", "Outside your areas", "You did not choose these areas, but the ads ask for skills you have.", others),
    group("german", "Needs more German", "The first ones ask for only one level more than you have. Those can be worth a try.", german.sort((x, y) => x.short - y.short || y.points - x.points), germanOpen ?? !(fits.length + learn.length + others.length)),
    adzuna(),
  ].filter(Boolean));
  if (!$("list").children.length) $("list").append(el("p", { className: "quiet" }, "No job matches these filters."));
  showSearch(all);
  if ($("remember").checked) store.save({ skills: [...me.skills], areas: [...me.areas], kinds: [...me.kinds], german: me.german });
}

function showChange(good) {
  const fresh = before ? [...me.skills].filter(s => !before.skills.has(s)) : [], was = before && rank(jobs, { ...me, skills: before.skills, german: before.german }).filter(r => r.good).length;
  $("change").textContent = before && (fresh.length || me.german > before.german)
    ? `New in your profile: ${[...fresh, ...(me.german > before.german ? [`German ${GERMAN[me.german]}`] : [])].join(", ")}. Good fits went from ${was} to ${good}.` : "";
}

function showLearn({ next, later, open, german }, all) {
  const box = [el("h2", {}, "Learn next")];
  if (next.length) box.push(el("ol", {}, ...next.map(x => el("li", {}, el("b", {}, x.skill),
    ` Asked in ${x.asked} of ${plural(open, "job")}.${x.unlocks ? ` It would give you ${plural(x.unlocks, "more good fit")}.` : ""} `,
    x.link ? el("a", { href: x.link, target: "_blank", rel: "noopener noreferrer" }, "Start here") : ""))));
  else box.push(el("p", {}, open ? "No single skill stands out this week. You cover most of what these ads ask for." : "There are too few jobs here to give advice."));
  if (german) {
    const gainAt = level => rank(jobs, { ...me, german: level }).filter(r => r.good).length - all.filter(r => r.good).length;
    const better = [1, 2, 3, 4, 5, 6].find(level => level > me.german && gainAt(level) > 0), gain = better ? gainAt(better) : 0;
    box.push(el("p", {}, el("b", {}, "German "), `${plural(german, "job needs", "jobs need")} more German than you have.${gain > 0 ? ` With ${GERMAN[better]} you would get ${plural(gain, "more good fit")}.` : ""}`));
  }
  if (open >= 15 && later.length) box.push(el("p", {}, el("b", {}, "Can wait "), `${later.join(", ")}. Only one ad asks for each of these.`));
  if (open && open < 15) box.push(el("p", { className: "quiet" }, `This is based on only ${plural(open, "job")}, so take it as a hint.`));
  $("learn").replaceChildren(...box);
}

function showSkills({ more }) {
  const flip = (s, on) => el("button", { type: "button", className: on ? "have" : "add", ariaLabel: `${on ? "Remove" : "Add"} ${s}`,
    onclick: () => { before = null; const skills = new Set(me.skills); for (const set of [skills, added]) on ? set.delete(s) : set.add(s); me = { ...me, skills }; render(); } }, `${s} ${on ? "×" : "+"}`);
  $("skills").replaceChildren(el("h2", {}, "Your skills"),
    el("div", { className: "pills" }, ...[...me.skills].sort().map(s => flip(s, true))),
    ...(me.skills.size ? [] : [el("p", {}, "We found none that we know. Add them below.")]),
    ...(more.length ? [el("h3", {}, "Do you also know any of these?"), el("p", { className: "quiet" }, "Only add what you could talk about in an interview."), el("div", { className: "pills" }, ...more.map(s => flip(s, false)))] : []));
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
    $("fileName").textContent = "Choose a file or drop it here";
    $("typed").open = true;
    fail(e.message);
  }
  $("go").disabled = false;
  $("file").value = ""; // so the same file can be chosen again after an edit
  if (cvText && me) $("form").requestSubmit(); // an updated CV shows new results at once
}

$("form").onsubmit = e => {
  e.preventDefault();
  const text = `${cvText}\n${$("skillsText").value}`;
  if (!text.trim() && !added.size) return fail("Please add your CV or type your skills.");
  run(new Set([...findSkills(text), ...added]));
};
$("file").onchange = e => takeFile(e.target.files[0]);
for (const type of ["dragover", "dragleave", "drop"]) $("drop").addEventListener(type, e => {
  e.preventDefault();
  $("drop").classList.toggle("over", type === "dragover");
  if (type === "drop") takeFile(e.dataTransfer.files[0]);
});
$("sample").onclick = () => {
  $("german").value = germanInCv(SAMPLE);
  tick($("areas"), new Set(["data", "biz", "fin"])); tick($("kinds"), new Set(["ws", "intern"]));
  run(new Set(findSkills(SAMPLE)));
};
$("again").onclick = () => { $("form").scrollIntoView(); $("file").click(); };
$("city").onchange = $("noGerman").onchange = () => { shown = {}; render(); };
$("remember").onchange = e => { store.save(null); if (e.target.checked) render(); };
$("share").onclick = async () => {
  const all = rank(jobs, me), text = `${all.filter(r => r.good).length} student jobs from this week fit my profile.${advise(all, me).next[0] ? ` What I should learn next: ${advise(all, me).next[0].skill}.` : ""} Check yours, it is free:`, url = location.origin + location.pathname;
  try {
    if (navigator.share) return await navigator.share({ text, url });
    await copy($("share"), `${text} ${url}`);
  } catch { /* closed by the student */ }
};
$("adGo").onclick = () => {
  const title = $("adTitle").value, text = $("adText").value, out = $("adResult");
  if (!me) return out.replaceChildren(el("p", { className: "error" }, "Please add your CV at the top first, so we know your skills."));
  if (text.trim().length < 100) return out.replaceChildren(el("p", { className: "error" }, "Please paste the full text of the ad."));
  const job = readAd(title, text), known = job.a[0] !== "other", r = score(known ? job : { ...job, a: [...me.areas] }, me);
  out.replaceChildren(el("p", { className: "big" }, el("b", {}, r.points), ` ${verdict(r)}`), ...reasons(r),
    known && !job.a.some(a => me.areas.has(a)) ? el("p", { className: "warn" }, `This looks like ${job.a.map(a => AREAS[a]).join(", ")}, which you did not choose.`) : "");
};

$("allAreas").onclick = () => { const boxes = [...$("areas").querySelectorAll("input")], on = !boxes.every(b => b.checked); boxes.forEach(b => { b.checked = on; }); };
chips($("areas"), AREAS); chips($("kinds"), KINDS);
$("german").append(...GERMAN.map((text, value) => el("option", { value }, text)));
try {
  await loadJobs();
  const saved = store.load();
  if (saved) {
    $("remember").checked = true;
    tick($("areas"), new Set(saved.areas)); tick($("kinds"), new Set(saved.kinds)); $("german").value = saved.german;
    added = new Set(saved.skills.filter(s => Object.hasOwn(SKILLS, s)));
    run(new Set(added));
  }
} catch { fail("The job list could not be loaded. Please reload the page."); }
