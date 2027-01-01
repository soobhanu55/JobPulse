/*! JobPulse, © 2026 Bhanu Prakash. All rights reserved. */
import { AREAS, KINDS, LANGS, LEVELS, SKILLS, advise, browse, englishInCv, findSkills, germanInCv, languageNamed, languagesInCv, nearby, norm, rank, readAd, score, suggestAreas, wanted, withSkills } from "./match.js";
import { readCv } from "./cv.js";
import { prepareFlight } from "./earth.js";
import { drawMap, FAMILY, familyOf, isIn, PLACE_NAMES, STATE_NAMES } from "./map.js";
import { cleanTitle, cvWords, groupOf, inCv } from "./words.js";

const $ = id => document.getElementById(id), DAY = 864e5, PAGE = 20, KEY = "jobpulse", SAFE_LINK = /^https:\/\//;
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(k => k != null && k !== "")); return e; };
const number = n => n.toLocaleString("en"), plural = (n, one, many = one + "s") => `${number(n)} ${n === 1 ? one : many}`;
const button = (text, onclick, props = {}) => el("button", { type: "button", onclick, ...props }, text);
const SAMPLE = "Student of Business Informatics. Skills: Python, SQL, Excel, Power BI, Git, data analysis, statistics, project management. English C1, German B1.";
const PLAIN = { open: "Your languages fit", more: "More language needed", all: "All jobs" };
const GROUPS = { fits: "Good fit", learn: "Learn a little first", near: "Other fields", language: "More language needed" };
const VIEWS = { jobs: "Jobs", learn: "Learn", skills: "Skills" };

let jobs = [], updated = "", newSince = "", cvLangs = {}, wordsJob = null, me = null, before = null, group = "fits", shown = PAGE, cvText = "", remember = false;
let added = new Set(), ownAreas = false; // skills added by hand, and whether the student chose the fields

const picked = box => new Set([...box.querySelectorAll("input:checked")].map(i => i.value));
const tick = (box, values) => box.querySelectorAll("input").forEach(i => { i.checked = values.has(i.value); });
const level = (id, value) => value === undefined ? $(id).querySelector("input:checked")?.value : tick($(id), new Set(value === null ? [] : [String(value)]));
const store = { // some browsers block storage, and the site must work without it
  load(key = KEY) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
  save(value, key = KEY) { try { value ? localStorage.setItem(key, JSON.stringify(value)) : localStorage.removeItem(key); return true; } catch { return false; } },
};
const today = () => new Date().toLocaleDateString("sv"); // 2026-12-31

const age = d => Math.round((Date.parse(new Date().toISOString().slice(0, 10)) - Date.parse(d)) / DAY);
const posted = d => { if (!d) return "open now, no date given"; const n = age(d); return n <= 0 ? "posted today" : n === 1 ? "posted yesterday" : `posted ${n} days ago`; };
const listed = a => a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`;

async function loadJobs() {
  const { jobs: all, updated: at } = await (await fetch("jobs.json")).json(), oldest = new Date(Date.now() - 31 * DAY).toISOString().slice(0, 10);
  jobs = all.filter(j => (!j.d || j.d > oldest) && SAFE_LINK.test(j.u));
  updated = at.slice(0, 10);
  $("stock").textContent = `${plural(jobs.length, "open job")} in Germany, ${number(jobs.filter(j => j.d && age(j.d) < 7).length)} new this week.`;
}

const fail = message => { $("error").textContent = message; };

// Back goes one step up: from a window to its page, from Learn or Skills to the jobs, from the jobs to the front page.
// On a phone the front page is two pages: the map, and below it the search. The history keeps the way we came.
const LEVEL = { start: 0, search: 1, jobs: 2, learn: 3, skills: 3 }, front = at => LEVEL[at] < 2;
const place = () => ({ path: ["start"], win: [], y: 0, ...history.state }), depth = () => place().path.length - 1 + place().win.length;
const phone = matchMedia("(max-width: 39.99rem)"), paged = () => phone.matches && !!light;
// On the results pages only the list moves. On a low screen the whole page does.
const scroller = () => { const box = page === "jobs" ? $("scroll") : front(page) ? null : $(page); return box && getComputedStyle(box).overflowY === "auto" ? box : document.scrollingElement; };
let page = "start", later = "", light = null, fly = null; // later: where to go after a step back; light: which jobs shine on the map
function go(at) {
  const { path } = place(), known = path.indexOf(at), next = known < 0 ? [...path.filter(p => LEVEL[p] < LEVEL[at]), at] : path.slice(0, known + 1), steps = next.length - 1 - depth();
  if (steps < 0) { later = known < 0 ? at : ""; return history.go(steps); } // popstate shows it
  if (steps) history.replaceState({ ...place(), y: scroller().scrollTop }, "");
  history[steps ? "pushState" : "replaceState"]({ path: next }, "");
  show();
}
function show() {
  if (later) { const at = later; later = ""; return go(at); }
  const { path, win, y } = place(), at = path.at(-1), from = page;
  if (!front(at) && !me) return history.go(-depth()); // after a reload the results are gone
  if (win.some(id => !$(id).open)) return history.go(-win.length);
  document.querySelectorAll("dialog[open]").forEach(d => win.includes(d.id) || d.close());
  if (at === page) return;
  page = at;
  const home = from === "search" && at === "start" && paged();
  document.body.className = at === "search" ? "start search" : at === "start" ? "start" : "app";
  $("form").hidden = !front(at); $("app").hidden = front(at);
  for (const v of Object.keys(VIEWS)) $(v).hidden = v !== at;
  $("views").querySelectorAll("[value]").forEach(b => b.setAttribute("aria-pressed", b.value === at));
  scroller().scrollTo(0, y);
  $("spot").hidden = true;
  if (front(at)) lightUp();
  if (home) requestAnimationFrame(() => fly?.(true)); // the earth brings the map back
}
function openWindow(id) {
  history.pushState({ ...place(), win: [...place().win, id] }, "");
  $(id).showModal();
}
history.scrollRestoration = "manual";
addEventListener("popstate", () => { leaving = false; halt(); show(); });
let leaving = false;
const halt = () => { fly?.stop(); light?.stop(); };
async function away(then, by = fly, how = "landed") { // over the earth to the next page, if the map is there
  if (leaving) return;
  leaving = true; await by?.();
  if (leaving) { leaving = false; then(); document.body.classList.add(how); }
}
async function glow() { // on a phone golden light grows out of the button, fills the screen and opens on the jobs
  const light = el("div", { className: "glow", ariaHidden: "true" }), from = $("go").getBoundingClientRect(), x = from.left + from.width / 2, y = from.top + from.height / 2;
  const put = size => `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${size})`, full = 3 * Math.hypot(innerWidth, innerHeight) / 200;
  document.body.append(light);
  await light.animate({ transform: [put(.2), put(full)], opacity: [.5, 1, 1] }, { duration: 480, easing: "cubic-bezier(.5, 0, .7, .6)", fill: "forwards" }).finished;
  requestAnimationFrame(() => { light.animate({ opacity: [1, 0] }, { duration: 620, easing: "ease-out", fill: "forwards" }).finished.then(() => light.remove()); }); // the jobs are ready by then
}
for (const type of ["click", "keydown"]) addEventListener(type, halt, true); // a tap skips the flight; the click is its last part, so it cannot press something on the next page
addEventListener("pointerup", () => { if (document.body.classList.contains("flying")) setTimeout(halt, 80); }, true); // Safari gives no click on an empty place
document.querySelectorAll("dialog").forEach(d => {
  d.onclose = () => { if (place().win.at(-1) === d.id) history.back(); };
  let beside = false; // a click next to the window closes it, but not a text selection that ends there
  const out = e => { const r = d.getBoundingClientRect(); return e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom); };
  d.addEventListener("pointerdown", e => { beside = out(e); });
  d.addEventListener("click", e => { if (beside && out(e)) d.close(); });
});

function profile(skills) { // nothing is required: a wish, a field or a CV each narrow the list on their own
  const kinds = picked($("kinds")), wish = $("wish").value.trim(), knows = { german: level("german"), english: level("english") }, areas = picked($("areas"));
  const third = languageNamed($("otherName").value), langs = { ...cvLangs, ...(third && { [third]: +(level("other") ?? 6) }) };
  return { skills, wish, areas, knows, langs, plain: !skills.size, want: wanted(wish, PLACE_NAMES) ?? (wish && !areas.size ? { terms: [wish], inTitle: () => false, test: () => false } : null),
    kinds: kinds.size ? kinds : new Set(Object.keys(KINDS)), german: +(knows.german ?? 6), english: +(knows.english ?? 6) }; // no level chosen: hide nothing
}
const mySkills = () => new Set([...findSkills(`${cvText}\n${$("skillsText").value}`), ...added]);

// On the map the jobs that match are bright, the others step back.
let spotted = "";
const lightUp = () => { spotted = ""; showPicks(); const p = profile(new Set()); light?.(p.want || p.areas.size || p.kinds.size < Object.keys(KINDS).length ? new Set(browse(jobs, p).map(r => r.job)) : null); };
function showSpot(name, x, y) { // the city or the state below the pointer
  $("spot").hidden = !name;
  if (!name) return;
  if (name !== spotted) $("spot").replaceChildren(el("b", {}, spotted = name), ` ${plural(browse(jobs, profile(new Set())).filter(r => isIn(name, r.job)).length, "job")}`); // counted once for each place
  $("spot").style.transform = `translate(${Math.min(x + 14, innerWidth - $("spot").offsetWidth - 8)}px, ${y - 44}px)`;
}

function run(skills, city = "") {
  fail("");
  $("city").replaceChildren(el("option", {}, city)); // a city or a state picked on the map
  before = me;
  me = profile(skills);
  render(true); go("jobs"); scroller().scrollTo(0, 0);
  $("headline").focus({ preventScroll: true });
}

const verdict = r => r.good ? "Good fit" : r.short > 1 ? "For later" : r.short === 1 ? "One language level away" : !r.miss.length ? "Possible" : r.points >= 45 ? "Learn a little first" : "Weak fit";

function languages({ job }, mine = me) { // what the ad says about German and English
  const say = (name, need, how, have) => how === "optional" ? `${name} is a plus` : how === "none" ? (name === "German" ? "No German asked" : "")
    : how ? `${how === "implied" ? `The ad is in ${name}, about ${LEVELS[need]} needed` : `${name} ${LEVELS[need]} asked`}${need > have ? `, you have ${LEVELS[have] === "None" ? "none" : LEVELS[have]}` : ""}` : "";
  const more = Object.entries(job.l ?? {}).map(([name, need]) => say(name, need, need ? "asked" : "optional", mine.langs?.[name] ?? need));
  return [say("German", job.g, job.gw, mine.german), say("English", job.e, job.ew, mine.english), ...more].filter(Boolean).join(" · ");
}

const chips = (label, list, className, max = 6) => list.length ? el("p", { className: "tags" }, el("span", { className: "label" }, label), ...list.slice(0, max).map(s => el("span", { className }, s)), list.length > max ? el("span", { className: "label" }, `+${list.length - max}`) : "") : "";

function gap(r) { // one sentence on what is missing
  if (r.good || !r.miss.length || r.short > 0) return "";
  const enough = score(r.job, withSkills(me, r.miss)).good;
  return enough ? el("p", {}, `With ${listed(r.miss.slice(0, 3))}${r.miss.length > 3 ? " and the rest" : ""}, this would be a good fit.`) : "";
}

const scoreBox = r => el("div", { className: `score${r.good ? " good" : ""}` }, el("p", {}, el("b", {}, r.points), el("small", {}, " out of 100")), el("strong", {}, verdict(r)));
const bars = r => el("dl", {}, ...[["Skills", 55], ["Your field", 30], ["Languages", 15]].flatMap(([name, max], i) => [el("dt", {}, name), el("dd", {}, el("meter", { max, value: r.parts[i], ariaLabel: `${name}: ${r.parts[i]} of ${max}` }))]));
const facts = r => [chips("You have", r.have, "have"), chips(r.good ? "Also asked" : "Missing", r.miss, "miss"), r.job.s.length ? "" : el("p", {}, "The ad names no skills we know, so read it closely."), gap(r),
  el("p", { className: "lang" }, [languages(r), r.job.m && "Mandatory internship: check that your degree includes one"].filter(Boolean).join(" · "))];

const fresh = r => r.job.d && age(r.job.d) < 3 ? el("span", { className: "new" }, "New") : "";
const open = r => el("a", { className: "open", href: r.job.u, target: "_blank", rel: "noopener noreferrer", ariaLabel: `Open the job: ${r.job.t}` }, "Open the job");
const card = r => el("li", { className: me.plain ? "plain" : r.good ? "good" : r.short > 0 ? "far" : "near" }, me.plain ? "" : scoreBox(r),
  el("div", { className: "body" }, el("h2", {}, el("a", { href: r.job.u, target: "_blank", rel: "noopener noreferrer" }, r.job.t)),
    el("p", { className: "who" }, el("i", { className: familyOf(r.job) }), el("b", {}, r.job.co), ` · ${[r.job.ci.slice(0, 3).join(", "), r.job.k.map(k => KINDS[k]).join(", "), posted(r.job.d)].join(" · ")} `, fresh(r)),
    ...(me.plain ? [chips("Asks for", r.job.s, "miss"), el("p", { className: "lang" }, languages(r))] : facts(r))),
  el("div", { className: "right" }, me.plain ? "" : bars(r), open(r), el("p", { className: "acts" }, listButton(r.job), button("Words for your CV", () => showWords(r.job), { className: "link" }))));

function render(first) {
  const all = me.plain ? browse(jobs, me) : rank(jobs, me), near = me.plain ? [] : nearby(jobs, me), tips = advise(all, me), names = me.plain ? PLAIN : GROUPS;
  const city = $("city").value, found = [...all, ...near], states = STATE_NAMES.filter(s => found.some(r => isIn(s, r.job))), cities = [...new Set(found.flatMap(r => r.job.ci))].filter(c => !states.includes(c)).sort((a, b) => a.localeCompare(b, "de"));
  $("city").replaceChildren(el("option", { value: "" }, "All of Germany"), ...[["States", states], ["Cities", cities]].map(([label, list]) => el("optgroup", { label }, ...list.map(c => el("option", {}, c)))));
  $("city").value = [...states, ...cities].includes(city) ? city : "";
  const mine = r => Object.keys(r.job.l ?? {}).some(s => s in me.langs), asking = [...all, ...near].filter(mine).length;
  $("langBox").hidden = !asking; $("langText").textContent = `Asks for my ${listed(Object.keys(me.langs).filter(s => all.some(r => s in (r.job.l ?? {}))).slice(0, 2)) || "languages"} (${number(asking)})`;
  if (!asking) $("myLang").checked = false;
  const dated = { visit: isNew }, since = $("since").value, pass = r => (!since || (dated[since]?.(r.job) ?? (r.job.d && age(r.job.d) < +since))) && (!$("myLang").checked || mine(r)) && (!$("city").value || isIn($("city").value, r.job)) && (!$("noGerman").checked || !r.job.g);
  const list = all.filter(pass), far = list.filter(r => r.short > 0);
  const sets = me.plain ? far.length ? { open: list.filter(r => r.short <= 0), more: far.sort((x, y) => x.short - y.short), all: [] } : { open: [], more: [], all: list }
    : { fits: list.filter(r => r.good), learn: list.filter(r => !r.good && r.short <= 0), near: near.filter(pass), language: far.sort((x, y) => x.short - y.short || y.points - x.points) };
  if (first || !sets[group]?.length) group = Object.keys(names).find(g => sets[g].length) ?? Object.keys(names)[0];

  const what = me.want ? me.want.terms.join(", ") : [...me.areas].map(a => AREAS[a]).slice(0, 3).join(", ") + (me.areas.size > 3 ? ` +${me.areas.size - 3}` : "");
  const town = $("city").value, here = all.filter(r => !town || isIn(town, r.job)), fits = here.filter(r => r.good).length, reach = here.filter(r => !r.good && r.short <= 0).length;
  $("headline").textContent = me.plain ? `${plural(reach + fits, "job")}${what ? ` for ${what}` : town ? "" : " for students"}${town ? ` in ${town}` : ""}${reach + fits < here.length ? " in your languages" : ""}` : fits ? `${plural(fits, "job")} ${town ? `in ${town} ` : ""}${fits === 1 ? "fits" : "fit"} you well` : reach ? `${plural(reach, "job")} within reach` : "Nothing close right now";
  $("about").textContent = [!me.plain && what, me.kinds.size < Object.keys(KINDS).length && [...me.kinds].map(k => KINDS[k]).join(", "), me.knows.german && `German ${LEVELS[me.german]}`, me.knows.english && `English ${LEVELS[me.english]}`, ...Object.entries(me.langs).slice(0, 3).map(([s, l]) => `${s} ${LEVELS[l]}`)].filter(Boolean).join(" · ");
  $("groups").replaceChildren(...Object.entries(names).filter(([key]) => !me.plain || sets[key].length).map(([key, name]) => { const b = button(`${name} `, () => { group = key; shown = PAGE; render(); scroller().scrollTo(0, 0); }, { disabled: !sets[key].length }); b.append(el("b", {}, number(sets[key].length))); b.setAttribute("aria-pressed", group === key); return b; }));
  $("groupPick").replaceChildren(...Object.entries(names).filter(([key]) => sets[key].length || key === group).map(([value, name]) => el("option", { value }, `${name} (${number(sets[value].length)})`))); $("groupPick").value = group;
  const on = ["city", "since"].filter(id => $(id).value).length + ["noGerman", "myLang"].filter(id => $(id).checked).length;
  $("openFilter").querySelector("span").textContent = on ? `Filters ${on}` : "Filters"; $("openFilter").classList.toggle("on", !!on); $("apply").textContent = sets[group].length ? `Show ${plural(sets[group].length, "job")}` : "No job left";
  const asks = jobs.filter(j => j.g > 0).length;
  $("hint").replaceChildren(!all.length ? el("span", {}, me.wish ? `Nothing for "${me.wish}" right now. If it is a company, our sources have no open student job there. Found one elsewhere? ` : "We have no job like this right now. Found one elsewhere? ", button("Check that job", showCheck, { className: "link" }))
    : me.plain ? el("span", {}, "Want to see how well you fit? ", button("Add your CV", () => $("edit").click(), { className: "link" }), " and every job gets a score.")
    : (before && first && news(all)) || { fits: `Your languages and most of your skills fit.${me.german < 4 ? ` ${number(asks)} of ${number(jobs.length)} jobs ask for German, so these are worth your time.` : " Apply to these first."}`,
      learn: "Your languages are enough. Some skills are missing, or the ad names none.", near: "Not what you searched for, but these ads ask for skills you have.", language: "These ask for more German or English than you have. The first ones are only one level away, so you can still try." }[group]);
  const other = me.want && all.length < 20 ? jobs.filter(me.want.test).length - all.length : 0;
  if (other > 0) $("hint").append(` ${plural(other, "more job")} for "${me.wish}" under other job types. `, button("Show them too", () => { tick($("kinds"), new Set()); run(me.skills); }, { className: "link" }));
  const newer = newSince ? all.filter(r => isNew(r.job)) : [];
  $("since").querySelector("[value=visit]").hidden = !newer.length;
  if (newer.length && !since) $("hint").prepend(el("b", {}, `${plural(newer.length, "new job")} since ${dayName(newSince)}${newer.some(r => r.good) && !me.plain ? `, ${number(newer.filter(r => r.good).length)} fit you well` : ""}. `), button("Show them", () => { $("since").value = "visit"; shown = PAGE; render(true); }, { className: "link" }), " ");
  $("list").replaceChildren(...sets[group].slice(0, shown).map(card));
  $("more").hidden = sets[group].length <= shown;
  $("views").querySelector("[value=skills]").hidden = me.plain;
  showFew(tips); showLearn(tips, all); showSkills(); showMine();
  if (remember) store.save({ skills: [...me.skills], langs: me.langs, areas: [...me.areas], kinds: [...picked($("kinds"))], german: me.knows.german, english: me.knows.english, wish: me.wish });
}

function news(all) { // after an updated CV
  if (before.plain) return "";
  const fresh = [...me.skills].filter(s => !before.skills.has(s)), more = [["German", "german"], ["English", "english"]].filter(([, k]) => me[k] > before[k]).map(([n, k]) => `${n} ${LEVELS[me[k]]}`);
  return fresh.length || more.length ? `New: ${[...fresh, ...more].join(", ")}. Good fits went from ${rank(jobs, { ...me, skills: before.skills, german: before.german, english: before.english }).filter(r => r.good).length} to ${all.filter(r => r.good).length}.` : "";
}

const change = (s, on) => { const skills = new Set(me.skills); for (const set of [skills, added]) on ? set.add(s) : set.delete(s); before = null; if (!on) delete cvLangs[s]; me = on ? withSkills(me, [s]) : { ...me, skills, langs: Object.fromEntries(Object.entries(me.langs).filter(([k]) => k !== s)) }; render(); };

function showFew({ more }) { // only for a CV with very few skills
  const few = !me.plain && me.skills.size < 4 && more.length;
  $("few").hidden = !few;
  if (few) $("few").replaceChildren(el("p", {}, el("b", {}, cvText ? `We found only ${plural(me.skills.size, "skill")} in your CV. ` : `Only ${plural(me.skills.size, "skill")} so far. `), "Do you also know any of these?"), el("p", { className: "tags" }, ...more.map(s => button(`${s} +`, () => change(s, true), { className: "add" }))));
}

function showLearn({ next, later, open, german }, all) {
  if (me.plain) { // the skills these ads name most often
    const asked = {};
    for (const r of all) for (const s of r.job.s) asked[s] = (asked[s] ?? 0) + 1;
    return $("learn").replaceChildren(el("h2", {}, "What these jobs ask for most"), el("ol", { className: "tiles" }, ...Object.entries(asked).sort((x, y) => y[1] - x[1]).slice(0, 9).map(([s, n]) =>
      el("li", {}, el("h3", {}, s), el("p", {}, `${number(n)} of ${plural(all.length, "job")} ask for it.`), SKILLS[s][1] ? el("a", { href: SKILLS[s][1], target: "_blank", rel: "noopener noreferrer" }, "Start learning") : ""))));
  }
  const fits = all.filter(r => r.good).length, box = next.map(x => [x.skill, `${number(x.asked)} of ${plural(open, "job")} ask for it.${x.unlocks ? ` It gives you ${plural(x.unlocks, "more good fit")}.` : ""}`, x.link]);
  if (german) for (const [name, key] of [["German", "german"], ["English", "english"]]) {
    const gain = l => rank(jobs, { ...me, [key]: l }).filter(r => r.good).length - fits, better = [1, 2, 3, 4, 5, 6].find(l => l > me[key] && gain(l) > 0);
    if (better) box.push([`${name} ${LEVELS[better]}`, `It gives you ${plural(gain(better), "more good fit")}.`]);
  }
  $("learn").replaceChildren(el("h2", {}, "What to learn next"), box.length ? el("ol", { className: "tiles" }, ...box.map(([name, why, link]) => el("li", {}, el("h3", {}, name), el("p", {}, why), link ? el("a", { href: link, target: "_blank", rel: "noopener noreferrer" }, "Start learning") : ""))) : el("p", {}, "You cover most of what these ads ask for."),
    open >= 15 && later.length ? el("p", {}, el("b", {}, "Can wait: "), `${later.join(", ")}. Only one ad asks for each.`) : "", open && open < 15 ? el("p", {}, `This is based on only ${plural(open, "job")}, so take it as a hint.`) : "");
}

function showSkills() {
  const input = el("input", { id: "skillName", placeholder: "Add a skill", autocomplete: "off" });
  input.setAttribute("list", "allSkills");
  input.onchange = () => { const s = Object.keys(SKILLS).find(k => k.toLowerCase() === input.value.trim().toLowerCase()); if (s) { change(s, true); $("skillName").focus(); } };
  $("skills").replaceChildren(el("h2", {}, "Skills we found"), el("p", {}, "Click a skill to remove it. Only add what you could talk about in an interview."),
    el("p", { className: "tags" }, ...[...me.skills].sort().map(s => button(`${s} ×`, () => change(s, false), { className: "have", ariaLabel: `Remove ${s}` }))), input,
    el("datalist", { id: "allSkills" }, ...Object.keys(SKILLS).filter(s => !me.skills.has(s)).map(s => el("option", { value: s }))),
    el("label", { className: "keep" }, el("input", { type: "checkbox", checked: remember, onchange: e => { keep(e.target.checked); render(); } }), "Remember me on this device"));
}

async function copy(b, text) {
  try { await navigator.clipboard.writeText(text); } catch { return; }
  const label = b.textContent;
  b.textContent = "Copied";
  setTimeout(() => { b.textContent = label; }, 1500);
}

async function takeFile(file) {
  if (!file) return;
  fail("");
  $("fileName").textContent = "Reading your CV…";
  try {
    cvText = await readCv(file);
    $("fileName").textContent = file.name;
    fillFrom(cvText);
  } catch (e) {
    cvText = "";
    $("fileName").textContent = phone.matches ? "Add your CV" : "Drop your CV here";
    fail(e.message);
  }
  $("file").value = ""; // so the same file can be chosen again after an edit
  if ($("check").open) { // the CV was added from the "Check a job" window
    if (cvText && me) { me = profile(mySkills()); render(true); }
    showCheck();
    if ($("pasteBox").value.trim()) checkAd();
  }
  if ($("words").open) { // a new version of the CV, to count the words again
    if (cvText && me) { me = profile(mySkills()); render(); }
    showWords(wordsJob);
  }
}
function fillFrom(text) { // show the student what we found, so it can be corrected
  const skills = new Set(findSkills(text)), german = germanInCv(text), english = englishInCv(text);
  if (german !== null) level("german", german);
  if (english !== null) level("english", english);
  if (!ownAreas) tick($("areas"), suggestAreas(skills, jobs));
  cvLangs = languagesInCv(text);
  const asked = s => jobs.filter(j => s in (j.l ?? {})).length, third = Object.keys(cvLangs).sort((a, b) => asked(b) - asked(a) || cvLangs[b] - cvLangs[a])[0];
  if (third) { $("otherName").value = third; level("other", cvLangs[third]); showThird(); }
  lightUp();
  if (page === "search") $("areas").querySelector(":checked")?.parentElement.scrollIntoView({ inline: "start", block: "nearest" }); // the row of fields is wider than a phone
  $("noCv").textContent = "No CV? Type your skills";
  $("found").textContent = `Found: ${[plural(skills.size, "skill"), german !== null && `German ${LEVELS[german]}`, english !== null && `English ${LEVELS[english]}`, ...Object.entries(cvLangs).map(([s, l]) => `${s} ${LEVELS[l]}`)].filter(Boolean).join(", ")}`;
}

$("form").onsubmit = e => {
  e.preventDefault();
  away(() => run(mySkills()), phone.matches ? glow : fly);
};
const dim = () => $("areaSet").classList.toggle("dim", !!wanted($("wish").value));
let typing;
$("wish").oninput = () => { dim(); clearTimeout(typing); typing = setTimeout(lightUp, 200); };
$("file").onchange = e => takeFile(e.target.files[0]);
$("areas").onchange = () => { ownAreas = true; lightUp(); };
$("kinds").onchange = lightUp;
for (const id of ["german", "english", "other"]) $(id).addEventListener("change", e => { if (e.target.checked) level(id, e.target.value); }); // one level at most, and a second click takes it back
$("langSet").onchange = () => showPicks();
for (const b of document.querySelectorAll(".reset")) b.onclick = () => { // as on the first visit
  for (const id of ["areas", "kinds", "german", "english", "other"]) tick($(id), new Set());
  for (const id of ["wish", "otherName", "skillsText"]) $(id).value = "";
  cvText = ""; cvLangs = {}; added = new Set(); ownAreas = false; fail(""); dim(); showThird(); store.save(null);
  $("fileName").textContent = phone.matches ? "Add your CV" : "Drop your CV here"; $("found").textContent = CV_HINT; $("noCv").textContent = "No CV? Type your skills";
  lightUp();
};
$("noCv").onclick = () => openWindow("typed");
$("typed").addEventListener("close", () => { const n = mySkills().size; $("noCv").textContent = !cvText && n ? `You typed ${plural(n, "skill")}` : "No CV? Type your skills"; showPicks(); });

// On small screens the choices open in a window, so the front page needs no scrolling. The same boxes move there and back.
const CV_HINT = $("found").textContent;
const PICKS = { areaSet: "Pick your fields", kindSet: "Type of job", langSet: "Your languages" };
function promise() { // the same number as the headline of the results
  const p = profile(mySkills()), able = (p.plain ? browse(jobs, p) : rank(jobs, p)).filter(r => r.good || r.short <= 0), fits = p.plain ? 0 : able.filter(r => r.good).length;
  return fits ? `Show ${plural(fits, "good fit")}` : able.length ? `Show ${plural(able.length, "job")}` : "Show my jobs";
}
function showPicks() {
  const levels = ["german", "english"].map(id => [id, level(id)]).filter(([, l]) => l !== undefined).map(([id, l]) => `${id === "german" ? "DE" : "EN"} ${LEVELS[l].slice(0, 2).replace("No", "0")}`);
  const say = { areaSet: ["Fields", picked($("areas")).size || ""], kindSet: ["Job type", picked($("kinds")).size || ""], langSet: ["Languages", levels.join(" ")] };
  $("picks").querySelectorAll("button").forEach(b => { const [name, now] = say[b.value]; b.replaceChildren(now && b.value === "langSet" ? now : name, now && b.value !== "langSet" ? el("b", {}, now) : ""); b.classList.toggle("on", !!now); });
  const chosen = picked($("areas")).size; document.querySelector("#areaSet .all").textContent = wanted($("wish").value) ? `"${$("wish").value.trim().slice(0, 18)}" is used instead` : chosen ? `${chosen} of ${Object.keys(AREAS).length} chosen` : `See all ${Object.keys(AREAS).length}`;
  if (phone.matches) $("go").textContent = promise();
}
for (const box of document.querySelectorAll("#picks, .all")) box.onclick = e => { const id = e.target.closest("button")?.value; if (!id) return; $("pickTitle").textContent = id === "langSet" && page === "search" ? "More about you" : PICKS[id]; $("pickBox").append($(id)); openWindow("pick"); };
$("pick").addEventListener("close", () => { for (const id of Object.keys(PICKS)) $("picks").before($(id)); });
matchMedia("(max-width: 70rem), (max-height: 40rem)").addEventListener("change", () => $("pick").close());
for (const type of ["dragover", "dragleave", "drop"]) document.addEventListener(type, e => { // the whole page takes the CV
  e.preventDefault();
  $("drop").classList.toggle("over", type === "dragover");
  if (type === "drop") { if (me && !$("check").open && !$("words").open) go(paged() ? "search" : "start"); takeFile(e.dataTransfer.files[0]); }
});
$("sample").onclick = () => { cvText = SAMPLE; $("fileName").textContent = "Sample CV"; fillFrom(SAMPLE); };
$("home").onclick = () => go("start");
document.querySelector(".logo").onclick = e => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); go("start"); } };
if (phone.matches) $("fileName").textContent = "Add your CV"; // nobody drags a file on a phone
$("down").onclick = () => away(() => go("search"));
let touch = null; // a swipe up or down on the map opens the search
addEventListener("touchstart", e => { touch = page === "start" && paged() && e.touches.length === 1 && !e.target.closest("dialog, header") ? e.touches[0] : null; }, { passive: true });
addEventListener("touchend", e => { const end = e.changedTouches[0]; if (touch && !e.touches.length && Math.abs(end.clientY - touch.clientY) > Math.max(45, 1.3 * Math.abs(end.clientX - touch.clientX))) away(() => go("search")); touch = null; }, { passive: true });
$("edit").onclick = () => { fail(""); if (paged()) return go("search"); addEventListener("popstate", () => $("wish").focus({ preventScroll: true }), { once: true }); go("start"); };
addEventListener("wheel", e => { // the wheel moves the list wherever the pointer is
  const box = scroller();
  if (!front(page) && box !== document.scrollingElement && !box.contains(e.target) && !e.target.closest("dialog, select")) box.scrollBy(0, e.deltaMode ? e.deltaY * 32 : e.deltaY);
}, { passive: true });
$("groupPick").onchange = e => { group = e.target.value; shown = PAGE; render(); scroller().scrollTo(0, 0); };
$("openFilter").onclick = () => openWindow("filter");
$("noFilter").onclick = () => { $("city").value = $("since").value = ""; $("noGerman").checked = $("myLang").checked = false; shown = PAGE; render(true); scroller().scrollTo(0, 0); };
function arrange() { // on a phone the filters have their own window and the hint moves with the list, so more jobs fit
  if (phone.matches) { $("filterBox").append($("filters")); $("scroll").prepend($("hint")); } else { $("groups").after($("filters")); $("scroll").before($("hint")); $("filter").close(); }
}
phone.addEventListener("change", arrange); arrange();
$("more").onclick = () => { shown += PAGE; render(); };
$("city").onchange = $("noGerman").onchange = $("myLang").onchange = $("since").onchange = () => { shown = PAGE; render(); };
$("share").onclick = async () => {
  const url = location.origin + location.pathname, text = me && !me.plain ? `${plural(rank(jobs, me).filter(r => r.good).length, "student job")} in Germany fit my profile right now. Check yours, it is free:` : "Find student jobs in Germany that fit your CV. Free, no account:";
  try { if (navigator.share) return await navigator.share({ text, url }); await copy($("share").querySelector("span"), `${text} ${url}`); } catch { /* closed by the student */ }
};
// Check a pasted job posting. Works before a search too, with whatever is filled in on the start page.
function showCheck() {
  const known = (me && !me.plain ? me.skills : mySkills()).size;
  $("pasteCv").replaceChildren(known ? `Compared with your ${plural(known, "skill")}. ` : "Without your CV we show what the ad asks for. ", button(known ? "Use another CV" : "Add your CV for a score", () => $("file").click(), { className: "link" }));
  if (!$("check").open) { $("pasteResult").replaceChildren(); openWindow("check"); $("pasteBox").focus(); }
}
function checkAd() {
  const text = $("pasteBox").value.trim(), lines = text.split("\n").map(l => l.trim()).filter(Boolean), out = $("pasteResult");
  if (text.length < 80) return out.replaceChildren(el("p", {}, "Please paste the whole ad, with the description. A title alone is not enough."));
  const title = lines.slice(0, 12).find(l => l.length < 160 && readAd(l, "").k.length) ?? lines[0].slice(0, 160); // portals often put the company first
  const who = me && !me.plain ? me : profile(mySkills()), job = readAd(title, text), r = score(job, { ...who, want: null, areas: new Set(job.a) }), learn = r.miss.filter(s => SKILLS[s][1]).slice(0, 3);
  const result = !job.s.length ? "We found no skills we know in this ad, so read it closely." : r.short > 0 ? `This job needs more ${job.g > who.german ? "German" : "English"} than you have.${r.short === 1 ? " It is only one level, so you can still try." : ""}`
    : r.good ? "Your languages and most of your skills fit. Apply!" : `Your languages are enough. ${r.miss.length > 1 ? "These skills are" : "This skill is"} still missing.`;
  out.replaceChildren(...[el("h3", {}, title), ...(who.plain ? [chips("Asks for", job.s, "miss", 14)] : [el("div", { className: r.good ? "good" : r.short > 0 ? "far" : "near" }, scoreBox(r)), el("p", { className: "strong" }, result), chips("You have", r.have, "have", 14), chips(r.good ? "Also asked" : "Missing", r.miss, "miss", 14)]),
    el("p", { className: "lang" }, languages(r, who)), el("p", {}, [job.k.map(k => KINDS[k]).join(", "), job.a[0] !== "other" && job.a.map(a => AREAS[a]).join(", ")].filter(Boolean).join(" · ")),
    job.m && el("p", {}, "It mentions a mandatory internship. Check that your degree includes one."),
    !who.plain && learn.length && el("p", {}, "Start learning: ", ...learn.flatMap((s, i) => [i ? ", " : "", el("a", { href: SKILLS[s][1], target: "_blank", rel: "noopener noreferrer" }, s)])),
    el("details", {}, el("summary", {}, "Words for your CV"), el("div", { className: "words" }, ...wordList(title, cvWords(title, text))))].filter(Boolean));
  out.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
// The words of one ad, to use in a CV for it. With a CV, it also shows which of them are already there.
const PARTS = { skill: "Skills", task: "Tasks and topics", study: "Fields of study", way: "How you work" };
function wordList(title, words, counted) {
  const cv = norm(cvText), there = cvText ? words.filter(w => inCv(cv, w)) : [], rest = words.filter(w => !there.includes(w)), name = cleanTitle(title);
  const known = cvText ? rest.filter(w => { const s = findSkills(w); return s.length && s.every(x => mySkills().has(x)); }) : []; // "Datenanalyse" for a CV that says "data analysis"
  const mark = w => there.includes(w) ? "✓ " : known.includes(w) ? "≈ " : "", tag = w => el("span", { className: mark(w) ? "have" : "miss" }, mark(w) + w);
  return [el("p", { className: "strong" }, "Job title"), el("p", {}, name),
    ...Object.entries(PARTS).flatMap(([group, label]) => { const list = words.filter(w => groupOf(w) === group); return list.length ? [el("p", { className: "strong" }, label), el("p", { className: "tags" }, ...list.map(tag))] : []; }),
    counted && words.length ? "" : words.length ? el("p", {}, there.length ? `✓ ${there.length} of ${plural(words.length, "word")} ${there.length === 1 ? "is" : "are"} already in your CV.` : cvText ? "None of these words is in your CV yet, at least not written like this." : "") : el("p", {}, "We found no typical CV words in this ad, so read it closely."),
    known.length ? el("p", {}, `≈ You have ${known.length === 1 ? "this" : "these"}, but write it differently. Use the ad's word.`) : "",
    el("p", { className: "note" }, "Only use what is true for you. An interviewer can ask about every word."),
    rest.length ? button(there.length ? `Copy the ${plural(rest.length, "other word")}` : "Copy the words", e => copy(e.target, [...(there.length ? [] : [name]), ...rest].join("\n")), { className: "main" }) : ""].filter(Boolean);
}
// How many words of the ad are in the CV. The student edits, adds the new file and sees the number go up.
let counted = {};
function showCvCheck(job) {
  const words = job.w ?? job.s, cv = norm(cvText), n = words.filter(w => inCv(cv, w)).length, last = counted.u === job.u ? counted.n : undefined, box = $("cvCheck");
  const file = text => button(text, () => $("file").click(), { className: "link" }), paste = el("textarea", { rows: 3, maxLength: 50000, ariaLabel: "Text of your CV", placeholder: "Paste the text of your CV" });
  const typed = el("details", {}, el("summary", {}, "Or paste the text"), paste, button("Count the words", () => { const text = paste.value.trim(); if (text) { cvText = text; showWords(job); } }, { className: "link" }));
  $("cvCheck").hidden = !words.length;
  if (!cvText) return box.replaceChildren(el("p", {}, el("b", {}, "Is your CV ready for this job? ")), el("p", {}, file("Add your CV"), " and see how many of these words it has. It stays on your device."), typed);
  counted = { u: job.u, n };
  box.replaceChildren(el("p", { className: "count" }, el("b", {}, `${n} of ${words.length}`), ` words of this ad are in your CV.${last !== undefined && last !== n ? ` Before: ${last}.` : ""}`), el("meter", { max: words.length, value: n, ariaLabel: `${n} of ${words.length} words` }),
    el("p", {}, n === words.length ? "All of them. Apply!" : "Changed your CV? ", n < words.length ? file("Check the new version") : ""), typed);
}

// Jobs the student saved or applied to. Kept in this browser with the title, so a closed job is still in the list.
const LIST = "jobpulse-list";
let mine = store.load(LIST) ?? {};
const saveList = change => { mine = store.load(LIST) ?? mine; change(mine); const kept = store.save(Object.keys(mine).length ? mine : null, LIST); visit(); showMine(!kept); };
const listLabel = job => mine[job.u] ? mine[job.u].applied ? "Applied ✓" : "Saved ✓" : "Save";
function listButton(job) {
  const b = button(listLabel(job), () => { if (mine[job.u]) return openList(); saveList(l => { l[job.u] = { t: job.t, co: job.co, ci: job.ci.slice(0, 3), saved: today() }; }); b.textContent = listLabel(job); }, { className: "link", ariaLabel: `Save the job: ${job.t}` });
  b.dataset.job = job.u;
  return b;
}
function openList() { showMine(); openWindow("mine"); }
function showMine(lost) {
  const all = Object.entries(mine).filter(([u]) => SAFE_LINK.test(u));
  $("openList").querySelector("span").textContent = all.length ? `My list ${all.length}` : "My list"; $("openList").dataset.n = all.length || "";
  document.querySelectorAll("[data-job]").forEach(b => { b.textContent = listLabel({ u: b.dataset.job }); });
  const waits = j => j.applied && !j.reply ? age(j.applied) : -1, order = ([, a], [, b]) => (waits(b) >= 10) - (waits(a) >= 10) || !!a.reply - !!b.reply || (b.applied ?? b.saved).localeCompare(a.applied ?? a.saved);
  const row = ([u, j]) => {
    const job = jobs.find(x => x.u === u), set = change => () => saveList(l => { if (l[u]) change(l[u]); }), days = waits(j), ago = n => n <= 0 ? "today" : n === 1 ? "yesterday" : `${n} days ago`;
    return el("li", {}, el("p", { className: "who" }, el("b", {}, j.co), ` · ${j.ci.join(", ")}`), el("h3", {}, el("a", { href: u, target: "_blank", rel: "noopener noreferrer" }, j.t)),
      el("p", {}, j.reply ? `Reply received. Applied ${ago(age(j.applied))}.` : j.applied ? `Applied ${ago(days)}.` : `Saved ${ago(age(j.saved))}.`, !job && !j.applied ? " No longer in our list, so it may be closed." : ""),
      days >= 10 ? el("p", { className: "nudge" }, "No reply yet? Write a short, friendly follow-up.") : "",
      el("p", { className: "acts" }, j.applied ? j.reply ? "" : button("I got a reply", set(x => { x.reply = today(); }), { className: "link" }) : button("I applied", set(x => { x.applied = today(); }), { className: "link" }),
        job && !j.applied ? button("Words for your CV", () => showWords(job), { className: "link" }) : "", button("Remove", () => saveList(l => { delete l[u]; }), { className: "link", ariaLabel: `Remove ${j.t}` })));
  };
  $("mineList").replaceChildren(el("p", {}, lost ? "Your browser blocks storage, so this list is gone when you close the page." : all.length ? "Saved in this browser only. Clearing your browser data deletes it." : "Press Save on a job and it appears here. Mark it when you apply, and we remind you after 10 days without a reply."), all.length ? el("ul", { className: "tiles" }, ...all.sort(order).map(row)) : "",
    all.length || remember ? el("p", { className: "note" }, "Not your own computer? ", button("Delete everything saved here", forget, { className: "link" })) : "");
}

// New since the last visit: we remember which day's job list this browser saw. Only for students who use "Remember me" or the list.
const VISIT = "jobpulse-visit", isNew = j => !!newSince && (j.n ?? j.d) > newSince;
const dayName = d => age(d) < 7 ? new Date(d).toLocaleDateString("en", { weekday: "long" }) : new Date(d).toLocaleDateString("en", { day: "numeric", month: "long" });
function visit() {
  if (!remember && !Object.keys(mine).length) { newSince = ""; return store.save(null, VISIT); }
  const last = store.load(VISIT);
  if (last?.on === today()) { newSince = last.before; if (last.seen !== updated) store.save({ ...last, seen: updated }, VISIT); } // the same day: keep showing what was new this morning
  else { newSince = last?.seen ?? ""; store.save({ on: today(), seen: updated, before: newSince }, VISIT); }
}
function keep(on) {
  remember = $("keep").checked = on;
  if (!on) store.save(null);
  visit();
}
function forget() { // for shared computers: the list, the skills and the last visit, and the CV in this tab
  if (!confirm("Delete your list and everything JobPulse saved in this browser?")) return;
  for (const key of [KEY, LIST, VISIT]) store.save(null, key);
  location.reload();
}
const showThird = () => { $("other").hidden = !$("otherName").value.trim(); };
$("otherName").oninput = showThird;
$("keep").onchange = e => keep(e.target.checked);
$("openList").onclick = openList;

function showWords(job) {
  wordsJob = job;
  $("wordsFor").textContent = job.co;
  showCvCheck(job);
  $("wordsList").replaceChildren(...wordList(job.t, job.w ?? job.s, true));
  if (!$("words").open) openWindow("words");
}
$("openCheck").onclick = showCheck;
$("pasteGo").onclick = checkAd;

for (const [box, options] of [[$("areas"), AREAS], [$("kinds"), KINDS]]) box.append(...Object.entries(options).map(([value, text]) => el("label", { className: box.id === "areas" ? `chip ${FAMILY[value] ?? "folk"}` : "chip" }, el("input", { type: "checkbox", value }), el("span", {}, text))));
$("langNames").append(...Object.keys(LANGS).map(value => el("option", { value })));
for (const id of ["german", "english", "other"]) $(id).append(...LEVELS.slice(id === "other" ? 1 : 0).map((text, i) => el("label", { className: "chip" }, el("input", { type: "checkbox", value: LEVELS.indexOf(text) }), el("span", { title: text }, text.replace(" / native", "")))));
$("views").append(...Object.entries(VIEWS).map(([value, name]) => button(name, () => go(value), { value })));
try {
  await loadJobs();
  light = drawMap($("sky"), $("map"), jobs, { ground: $("ground"), spot: showSpot, pick: (place, dive) => away(() => run(mySkills(), place), dive, "entered") });
  if (light) fly = prepareFlight($("map"), light.place);
  $("map").classList.toggle("none", !light); $("form").classList.toggle("flat", !light); document.documentElement.classList.toggle("whole", !light); // without a map the front page is one page
  const saved = store.load();
  remember = $("keep").checked = !!saved;
  visit(); showMine();
  if (saved) {
    ownAreas = true;
    cvLangs = Object.fromEntries(Object.entries(saved.langs ?? {}).filter(([s]) => Object.hasOwn(LANGS, s)));
    const [third] = Object.entries(cvLangs);
    if (third) { $("otherName").value = third[0]; level("other", third[1]); showThird(); }
    tick($("areas"), new Set(saved.areas)); tick($("kinds"), new Set(saved.kinds)); level("german", saved.german ?? null); level("english", saved.english ?? null); $("wish").value = saved.wish ?? ""; dim();
    added = new Set(saved.skills.filter(s => Object.hasOwn(SKILLS, s)));
    $("found").textContent = `We remember ${plural(added.size, "skill")}. Drop a new CV to update them.`;
    run(new Set(added));
  } else show();
} catch { fail("The job list could not be loaded. Please reload the page."); }
