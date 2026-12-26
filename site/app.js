import { AREAS, GERMAN, KINDS, SKILLS, advise, findSkills, germanInCv, nearby, rank, readAd, score, searchWords } from "./match.js";
import { readCv } from "./cv.js";

const $ = id => document.getElementById(id), DAY = 864e5, PAGE = 6, KEY = "jobpulse";
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(k => k != null && k !== "")); return e; };
const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;
const SAFE_LINK = /^https:\/\//;
const WEEKS = ["Last 7 days", "8 to 14", "15 to 21", "22 to 30 days"], age = d => Math.round((Date.parse(new Date().toISOString().slice(0, 10)) - Date.parse(d)) / DAY), week = d => !d ? -1 : Math.min(3, Math.floor(Math.max(0, age(d)) / 7));
const SAMPLE = "Student of Business Informatics. Skills: Python, SQL, Excel, Power BI, Git, data analysis, statistics, project management. English C1, German B1.";

let jobs = [], me = null, before = null, added = new Set(), cvText = "", day = null, shown = {}, germanOpen = null; // added: skills the student ticked by hand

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
  const oldest = new Date(Date.now() - 31 * DAY).toISOString().slice(0, 10);
  jobs = all.filter(j => (!j.d || j.d > oldest) && SAFE_LINK.test(j.u));
  $("stock").textContent = `${plural(jobs.length, "open job")}, ${jobs.filter(j => week(j.d) === 0).length} of them new in the last 7 days. Updated ${new Date(updated).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}.`;
}

function fail(message) { $("error").textContent = message; if (message) $("error").scrollIntoView({ block: "center" }); }

function run(skills) {
  const next = { skills, areas: picked($("areas")), kinds: picked($("kinds")), german: +$("german").value };
  if (!next.areas.size) return fail("Please choose at least one career area.");
  if (!next.kinds.size) return fail("Please choose at least one type of job.");
  fail("");
  before = me;
  me = next;
  day = null; shown = {}; germanOpen = null; $("city").value = ""; $("noGerman").checked = false;
  render();
  $("results").hidden = false;
  $("headline").focus({ preventScroll: true });
  $("results").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

const germanText = r => r.job.gw === "none" ? "No German asked, the ad is in English" : r.job.gw === "optional" ? "German is a plus, not a must"
  : `${r.job.gw === "implied" ? `Ad is in German, so about ${GERMAN[r.job.g]} is likely needed` : `German ${GERMAN[r.job.g]} asked`}${r.short > 0 ? `, you have ${GERMAN[me.german]}` : ""}`;

const tags = (label, list, className) => list.length ? el("p", { className: "tags" }, `${label} `, ...list.flatMap(s => [el("span", { className }, s), " "])) : null;

const verdict = r => r.good ? "Good fit" : r.short > 1 ? "For later" : r.short === 1 ? "One level away" : !r.miss.length ? "Possible" : r.points >= 45 ? "Learn first" : "Weak fit";

const listed = a => a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`;
function gap(r) { // what stands between the student and this job, in one sentence
  if (r.good || !r.miss.length) return null;
  const enough = score(r.job, { ...me, areas: new Set(r.job.a), skills: new Set([...me.skills, ...r.miss]) }).good, some = r.miss.slice(0, 4), rest = r.miss.length - some.length;
  return el("p", { className: "warn" }, `You don't have ${rest ? `${some.join(", ")} and ${rest} more` : listed(some)} yet. ${enough ? "With this, the job would be a good fit." : "Learning this would bring you closer."}`);
}

const reasons = r => [
  tags("You have", r.have, "have"), r.good ? tags("Also asked", r.miss, "miss") : gap(r),
  r.job.s.length ? null : el("p", { className: "quiet" }, "This ad names no skills we know, so read it closely."),
  el("p", { className: r.job.g ? "quiet" : "english" }, germanText(r)),
  r.job.m ? el("p", { className: "warn" }, "This ad mentions a mandatory internship. Check that your degree includes one.") : null,
].filter(Boolean);

const ago = d => { const n = age(d); return n <= 0 ? "today" : n === 1 ? "yesterday" : `${n} days ago`; };

const card = r => el("li", { className: r.good ? "job good" : "job" },
  el("div", { className: "score" }, el("b", {}, r.points), el("span", {}, verdict(r))),
  el("div", {},
    el("h4", {}, el("a", { href: r.job.u, target: "_blank", rel: "noopener noreferrer" }, r.job.t)),
    el("p", { className: "meta" }, [r.job.co, r.job.ci.slice(0, 3).join(", "), r.job.k.map(k => KINDS[k]).join(", "), r.job.d ? `posted ${ago(r.job.d)}` : "open now, the ad gives no date"].join(" · ")),
    ...reasons(r)));

const moreButton = (key, total) => total > (shown[key] ?? PAGE) ? el("button", { type: "button", onclick: () => { shown[key] = (shown[key] ?? PAGE) + 2 * PAGE; render(); } }, "Show more") : null;

function germanHint(list) {
  const next = list.filter(r => r.short === 1).length;
  return next ? `${plural(next, "job is", "jobs are")} only one level away from you, and you can try to apply. The others are a goal for later.` : "A goal for later. Every German level opens more of these.";
}

function group(key, title, hint, list, open) {
  if (!list.length) return null;
  const head = el("h3", {}, `${title} `, el("span", { className: "count" }, list.length));
  const body = [el("p", { className: "quiet" }, hint), el("ol", {}, ...list.slice(0, shown[key] ?? PAGE).map(card)), moreButton(key, list.length)].filter(Boolean);
  if (open === undefined) return el("section", { className: "group" }, head, ...body);
  const box = el("details", { className: "group", open }, el("summary", {}, head), ...body);
  box.ontoggle = () => { germanOpen = box.open; };
  return box;
}

async function copy(button, text) {
  try { await navigator.clipboard.writeText(text); } catch { return; }
  const label = button.textContent;
  button.textContent = "Copied";
  setTimeout(() => { button.textContent = label; }, 1500);
}

function showSearch(all) {
  $("search").replaceChildren(el("h2", {}, "Search other portals too"),
    el("p", {}, `${me.german < 4 ? "These searches are in English on purpose: ads with an English title usually need less German. " : ""}Copy one and paste it into LinkedIn, Indeed, StepStone or your university's job board. Set the date filter to the last week.`),
    el("div", { className: "pills" }, ...searchWords(me, all).map(w => { const b = el("button", { type: "button", className: "add" }, w); b.onclick = () => copy(b, w); return b; })),
    el("p", {}, "Found an ad you like? ", el("a", { href: "#check" }, "Paste it here"), " to see how well it fits you."));
}

function render() {
  const all = rank(jobs, me), good = all.filter(r => r.good), tips = advise(all, me);
  const near = nearby(jobs, me), reach = all.filter(r => !r.good && r.short <= 0 && r.points >= 45).length + near.length;
  $("headline").replaceChildren(...(good.length ? [el("mark", {}, plural(good.length, "good fit")), reach ? ` and ${reach} more within reach` : ""]
    : reach ? [el("mark", {}, plural(reach, "job")), " within reach"] : ["Nothing close right now, but here is what helps"]));
  showChange(good.length);
  $("note").textContent = !all.length ? "No job of this type was posted in your area this month. Our source has few jobs in some fields, so please use the search words for other portals too."
    : good.length < 5 ? "Is one of your skills missing from the list? Add it under Your skills, and the results change right away." : "";
  $("truth").textContent = me.german < 4 ? `Most student jobs in Germany ask for German or are written in German: ${jobs.filter(j => j.g > 0).length} of the ${jobs.length} we have now. The jobs you can reach come first, and the others are at the end of the list.` : "";
  showLearn(tips, all);
  showSkills(tips);

  const counts = WEEKS.map((_, w) => all.filter(r => week(r.job.d) === w).length), most = Math.max(1, ...counts);
  $("week").replaceChildren(...WEEKS.map((label, w) => {
    const bar = el("i");
    bar.style.height = `${Math.round(counts[w] / most * 36) + 2}px`;
    const b = el("button", { type: "button", onclick: () => { day = day === w ? null : w; shown = {}; render(); } }, bar, el("b", {}, counts[w]), el("span", {}, label));
    b.setAttribute("aria-pressed", day === w);
    return b;
  }));

  const city = $("city").value, cities = [...new Set([...all, ...near].flatMap(r => r.job.ci))].sort((a, b) => a.localeCompare(b, "de"));
  $("city").replaceChildren(el("option", { value: "" }, "Anywhere in Germany"), ...cities.map(c => el("option", {}, c)));
  $("city").value = cities.includes(city) ? city : "";
  const pass = r => (day === null || week(r.job.d) === day) && (!$("city").value || r.job.ci.includes($("city").value)) && (!$("noGerman").checked || !r.job.g);
  const list = all.filter(pass), learn = list.filter(r => !r.good && r.short <= 0), german = list.filter(r => r.short > 0), fits = list.filter(r => r.good), others = near.filter(pass);
  $("list").replaceChildren(...[
    group("fits", "Good fits", "You meet the German level and most of the skills. Apply to these first.", fits),
    group("learn", "Learn a little first", "Your German is enough. These ads ask for skills you don't have yet, or name none at all.", learn),
    group("near", "Outside your areas", "You did not choose these areas, but the ads ask for skills you have.", others),
    group("german", "With more German", germanHint(german), german.sort((x, y) => x.short - y.short || y.points - x.points), germanOpen ?? !(fits.length + learn.length + others.length)),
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
  else box.push(el("p", {}, open ? "No single skill stands out. You cover most of what these ads ask for." : "There are too few jobs here to give advice."));
  if (german) {
    const gainAt = level => rank(jobs, { ...me, german: level }).filter(r => r.good).length - all.filter(r => r.good).length;
    const better = [1, 2, 3, 4, 5, 6].find(level => level > me.german && gainAt(level) > 0), gain = better ? gainAt(better) : 0;
    box.push(el("p", {}, el("b", {}, "German "), gain > 0 ? `With ${GERMAN[better]} you would get ${plural(gain, "more good fit")}.` : `Each level opens more of the ${plural(german, "job")} that ask for German.`));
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
  const all = rank(jobs, me), text = `${all.filter(r => r.good).length} student jobs in Germany fit my profile right now.${advise(all, me).next[0] ? ` What I should learn next: ${advise(all, me).next[0].skill}.` : ""} Check yours, it is free:`, url = location.origin + location.pathname;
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
