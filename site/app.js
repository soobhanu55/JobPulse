import { AREAS, GERMAN, KINDS, SKILLS, advise, findSkills, germanInCv, rank, readAd, score } from "./match.js";
import { readCv } from "./cv.js";

const $ = id => document.getElementById(id), DAY = 864e5, PAGE = 12, KEY = "jobpulse";
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(k => k != null && k !== "")); return e; };
const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;
const SAMPLE = "Student of Business Informatics. Skills: Python, SQL, Excel, Power BI, Git, data analysis, statistics, project management. English C1, German B1.";

let jobs = [], me = null, before = null, added = new Set(), cvText = "", day = "", shown = PAGE; // added: skills the student ticked by hand

const chips = (box, options) => box.append(...Object.entries(options).map(([value, text]) =>
  el("label", { className: "chip" }, el("input", { type: "checkbox", value }), el("span", {}, text))));
const picked = box => new Set([...box.querySelectorAll("input:checked")].map(i => i.value));
const tick = (box, values) => box.querySelectorAll("input").forEach(i => { i.checked = values.has(i.value); });
const store = { // some browsers block storage, and the site must work without it
  load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } },
  save(value) { try { value ? localStorage.setItem(KEY, JSON.stringify(value)) : localStorage.removeItem(KEY); } catch { /* not remembered */ } },
};

async function loadJobs() {
  const { updated, jobs: all } = await (await fetch("jobs.json")).json();
  const oldest = new Date(Date.now() - 7 * DAY).toISOString().slice(0, 10);
  jobs = all.filter(j => j.d > oldest && j.u.startsWith("https://www.arbeitnow.com/"));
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
  day = ""; $("city").value = ""; $("fits").checked = false;
  render();
  $("results").hidden = false;
  $("headline").focus({ preventScroll: true });
  $("results").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

const germanText = r => r.job.gw === "none" ? "No German asked" : r.job.gw === "optional" ? "German is a plus, not a must"
  : `${r.job.gw === "implied" ? `Ad is in German, so about ${GERMAN[r.job.g]} is likely needed` : `German ${GERMAN[r.job.g]} asked`}${r.short > 0 ? `, you have ${GERMAN[me.german]}` : ""}`;

const tags = (label, list, className) => list.length ? el("p", { className: "tags" }, `${label} `, ...list.flatMap(s => [el("span", { className }, s), " "])) : null;

const verdict = r => r.good ? "Good fit" : r.short > 1 ? "Needs more German" : r.points >= 45 ? "Possible" : "Weak fit";

const reasons = r => [
  tags("You have", r.have, "have"), tags("Missing", r.miss, "miss"),
  r.job.s.length ? null : el("p", { className: "quiet" }, "This ad names no skills we know, so read it closely."),
  el("p", { className: r.short > 0 ? "warn" : "quiet" }, germanText(r)),
  r.job.m ? el("p", { className: "warn" }, "This ad mentions a mandatory internship. Check that your degree includes one.") : null,
].filter(Boolean);

const ago = d => { const n = Math.round((Date.parse(new Date().toISOString().slice(0, 10)) - Date.parse(d)) / DAY); return n <= 0 ? "today" : n === 1 ? "yesterday" : `${n} days ago`; };

const card = r => el("li", { className: r.good ? "job good" : "job" },
  el("div", { className: "score" }, el("b", {}, r.points), el("span", {}, verdict(r))),
  el("div", {},
    el("h3", {}, el("a", { href: r.job.u, target: "_blank", rel: "noopener noreferrer" }, r.job.t)),
    el("p", { className: "meta" }, [r.job.co, r.job.ci.slice(0, 3).join(", "), r.job.k.map(k => KINDS[k]).join(", "), `posted ${ago(r.job.d)}`].join(" · ")),
    ...reasons(r)));

function render() {
  const all = rank(jobs, me), good = all.filter(r => r.good), tips = advise(all, me);
  $("headline").replaceChildren(el("mark", {}, plural(good.length, "good fit")), ` among ${plural(all.length, "job")} this week`);
  showChange(good.length);
  $("note").textContent = !all.length ? "No job of this type was posted in your area this week. Try another area or type of job, or come back in a few days."
    : good.length < 5 ? "Few jobs fit your profile right now. Check your skills list first: a skill that is missing from your CV cannot count." : "";
  showLearn(tips, all);
  showSkills(tips);

  const today = Date.now(), days = [6, 5, 4, 3, 2, 1, 0].map(n => new Date(today - n * DAY).toISOString().slice(0, 10));
  const most = Math.max(1, ...days.map(d => all.filter(r => r.job.d === d).length));
  $("week").replaceChildren(...days.map(d => {
    const n = all.filter(r => r.job.d === d).length, bar = el("i");
    bar.style.height = `${Math.round(n / most * 36) + 2}px`;
    const b = el("button", { type: "button", onclick: () => { day = day === d ? "" : d; shown = PAGE; render(); } }, bar, el("b", {}, n), el("span", {}, new Date(d).toLocaleDateString("en-GB", { weekday: "short" })));
    b.setAttribute("aria-pressed", day === d);
    return b;
  }));

  const city = $("city").value, cities = [...new Set(all.flatMap(r => r.job.ci))].sort((a, b) => a.localeCompare(b, "de"));
  $("city").replaceChildren(el("option", { value: "" }, "Anywhere in Germany"), ...cities.map(c => el("option", {}, c)));
  $("city").value = cities.includes(city) ? city : "";
  const list = all.filter(r => (!day || r.job.d === day) && (!$("city").value || r.job.ci.includes($("city").value)) && (!$("fits").checked || r.good));
  $("list").replaceChildren(...list.slice(0, shown).map(card), ...(list.length || !all.length ? [] : [el("li", { className: "quiet" }, "No job matches these filters.")]));
  $("more").hidden = list.length <= shown;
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
    box.push(el("p", {}, el("b", {}, "German "), `${plural(german, "job needs", "jobs need")} clearly more German than you have.${gain > 0 ? ` With ${GERMAN[better]} you would get ${plural(gain, "more good fit")}.` : ""}`));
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
  tick($("areas"), new Set(["data", "biz"])); tick($("kinds"), new Set(["ws", "intern"]));
  run(new Set(findSkills(SAMPLE)));
};
$("again").onclick = () => { $("form").scrollIntoView(); $("file").click(); };
$("more").onclick = () => { shown += PAGE; render(); };
$("city").onchange = $("fits").onchange = () => { shown = PAGE; render(); };
$("remember").onchange = e => { store.save(null); if (e.target.checked) render(); };
$("share").onclick = async () => {
  const all = rank(jobs, me), text = `${all.filter(r => r.good).length} student jobs from this week fit my profile.${advise(all, me).next[0] ? ` What I should learn next: ${advise(all, me).next[0].skill}.` : ""} Check yours, it is free:`, url = location.origin + location.pathname;
  try {
    if (navigator.share) return await navigator.share({ text, url });
    await navigator.clipboard.writeText(`${text} ${url}`);
    $("share").textContent = "Copied";
    setTimeout(() => { $("share").textContent = "Share"; }, 2000);
  } catch { /* closed by the student */ }
};
$("adGo").onclick = () => {
  const title = $("adTitle").value, text = $("adText").value, out = $("adResult");
  if (!me) return out.replaceChildren(el("p", { className: "error" }, "Please add your CV at the top first, so we know your skills."));
  if (text.trim().length < 100) return out.replaceChildren(el("p", { className: "error" }, "Please paste the full text of the ad."));
  const job = readAd(title, text), known = job.a.length > 0, r = score(known ? job : { ...job, a: [...me.areas] }, me);
  out.replaceChildren(el("p", { className: "big" }, el("b", {}, r.points), ` ${verdict(r)}`), ...reasons(r),
    known && !job.a.some(a => me.areas.has(a)) ? el("p", { className: "warn" }, `This looks like ${job.a.map(a => AREAS[a]).join(", ")}, which you did not choose.`) : "");
};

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
