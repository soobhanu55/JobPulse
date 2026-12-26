// The matching rules. Used by the website (for CVs and pasted ads) and by collect.js (for the job feed).

export const KINDS = { ws: "Working student", intern: "Internship", thesis: "Thesis", side: "Side job (Minijob)", junior: "First full-time job" };
export const AREAS = {
  it: "Software & IT", data: "Data & AI", eng: "Engineering", arch: "Architecture & construction", env: "Energy & environment",
  sci: "Science & lab", health: "Health, sport & care", fin: "Finance & accounting", biz: "Business & consulting", adm: "Office & administration",
  law: "Law & compliance", hr: "HR & recruiting", mkt: "Marketing & sales", media: "Media, languages & writing", des: "Design & photo",
  edu: "Education & social work", hosp: "Retail, hospitality & events", log: "Logistics & purchasing", other: "Something else",
};
export const GERMAN = ["None", "A1", "A2", "B1", "B2", "C1", "C2 / native"];
export const GOOD = 65;

const KIND_RULES = {
  thesis: /thes[ie]s\b|abschlussarbeit|masterarbeit|bachelorarbeit|studienarbeit|semesterarbeit/,
  ws: /werkstud|working student|studentische|student (assistant|job)|^students?(\*?in|\/-?in|en)?\b|hiwi\b/,
  intern: /praktik|\binternships?\b|\binterns?\b|praxissemester/,
  side: /minijob|nebenjob|aushilf|studentenjob|ferienjob/,
  junior: /\bjunior\b|trainee|graduate|absolvent|berufseinst|\bentry\b/,
};
const SENIOR = /\bsenior\b|\blead\b|head of|leiter(in)?\b|team ?lead|director|principal|leitung\b/;

const AREA_RULES = {
  data: /\bdata|daten(?!schutz|erfass)|\bai\b|\bki\b|machine learning|\bml\b|analytics|\bbi\b|business intelligence|kuenstliche intell|\bllm|computer vision|robot|\bslam\b|point.?cloud|reinforcement|transformer.modell|foundation model|segmentation|semantisch|neural|algorithm/,
  it: /software|develop(er|ment engineer)|entwickler|frontend|backend|full.?stack|devops|\bcloud\b|\bit\b|\bit-|informati[ck]|\bweb|cyber|security|\bqa\b|test(er|ing|automat)|system.?admin|\bsap\b|programm|computer|digitalisier|embedded|platform|fuzzing|backdoor|\bapps?\b|release|internet of things|\biot\b/,
  eng: /engineer(ing)?\b(?!.*(software|data|cloud|gtm|machine learning|\bai\b))|ingenieur|maschinenbau|mechani|elektro|electri|konstruktion|\bcad\b|fertigung|produktion|manufactur|aircraft|automotive|qualitaet|quality|robotic|hardware|verfahrens|techni(k|sch)|technolog|robot|fahrzeug|motor(en|sport)?\b|motorenentw|karosserie|rohbau|montage|powertrain|triebstrang|antrieb|bordnetz|batter|brennstoff|laser|\bopti(k|sch|cal)|werkstoff|metall|3d.?druck|additive|zerspan|machining|fabrik|\bflug|luftfahrt|raumfahrt|satelli|aerospace|aircraft|drohne|drone|pruefstand|waerme|thermi|sensor|mikrosystem|halbleiter|semiconductor|aerodynam|turbul/,
  arch: /^(?!.*(software|solution|cloud|data|enterprise)).*archite[ck]t|hochbau|tiefbau|bauleit|\bbau(ing|wes|zeich|proj|tech)|tragwerk|\bbim\b|\btga\b|construction|stadtplan|immobilien|real estate|facility/,
  env: /energie|energy|solar|photovolta|\bwind\b|windkraft|umwelt|environment|nachhaltig|sustainab|\besg\b|klima|climate|agrar|landwirt|\bforst|wasserstoff|hydrogen|\bh2\b|recycl|oekobilanz|kraftwerk/,
  sci: /scien(ce|tist)(?<!data scien(ce|tist))|chemi|biolog|biotech|\blabor(ant|\b)|laboratory|physi(k|cs)\b|physiker|forschung|\bresearch(?!.*\bux)|geolog|material(wiss|science| science)|quant(en|um)|stammzell|stem cell|zellkultur|protein|membran|kataly|cataly|pyrolyse|polymer|biokunststoff|extraktion|analytik|molek|diamant|diamond|wolken|atmosph|reststoff/,
  health: /medizin|medical|pflege|klini[ks]|clinical|health|gesund|patient|therap|\barzt|aerzt|apothek|pharma|psycholog|fitness|\bsport|ernaehrung|nutrition/,
  fin: /financ|finanz|controll|account(?!.*(manage|execut))|buchhalt|\baudit|steuer(?!ung)|\btax\b|invest|\brisk|insurance|versicherung|venture|\bbank|treasury|payroll|fakturier/,
  biz: /business|consult|\bberat(er|ung)|unternehmensberat|operations|project|projekt|strateg|founder|product (manage|owner)|produktmanage|prozess|\bprocess|management\b|analyst|innovation|transformation/,
  adm: /office|assist|\bbuero|empfang|sekretar|sachbearb|verwaltung|administration|datenerfass|politi|public (sector|policy)/,
  law: /legal|\brecht|\bjura\b|jurist|anwalt|\blaw\b|compliance|datenschutz|privacy|patent|regulator/,
  hr: /\bhr\b|human resources|recruit|talent|people|\bpersonal(er|wes|abt|manage|entwick|refer|gewinn)|employer brand/,
  mkt: /marketing|sales|vertrieb|kundenakquise|social media|\bseo\b|brand|e-?commerce|growth|campaign|influencer|customer|kunden|account (manage|execut)|\bgtm\b|partnership/,
  media: /redakt|journal|editor|content|\btexter|copywrit|uebersetz|translat|lektor|video|radio|podcast|\bfilm|social media|kommunikation|communicat|\bpr\b|public relations|medien|\bmedia\b/,
  des: /design|\bux\b|\bui\b|foto|photo|grafik|graphic|creative|kreativ/,
  edu: /paedagog|erzieh|lehr(er|kraft)|teach|\btutor|nachhilfe|\bsozial(?!vers)|\bkita\b|kinder|jugend|\btrainer|e-?learning|education|(?<!aus)bildung/,
  hosp: /gastro|hotel|restaurant|kellner|servicekraft|barista|\bkoch|kueche|verkaeuf|einzelhandel|retail|\bkasse|\bstore|filial|event|veranstalt|touris|\breise|travel|promot(er|ion)|\bmesse/,
  log: /logisti|supply chain|\blager|warehouse|versand|einkauf|procurement|purchasing|fahrer|driver|chauffeur|fulfil|transport|beschaffung|lieferant|lieferkette|leergut/,
};

// name: [pattern, page to start learning (optional), weight (optional)]
export const SKILLS = {
  "Python": [/\bpython\b/, "https://docs.python.org/3/tutorial/"],
  "SQL": [/\bsql\b|mysql|postgres/, "https://sqlbolt.com/"],
  "R": [/\brstudio\b|\br[- ](programming|studio)|\b(python|sql|matlab|stata|spss)( |, | and | und | oder | or |\/)+r\b|\br( |, | and | und | oder | or |\/)+(python|sql|matlab|stata|spss)\b/, "https://r4ds.hadley.nz/"],
  "Java": [/\bjava\b/, "https://dev.java/learn/"],
  "JavaScript": [/javascript|\bnode\.?js\b/, "https://javascript.info/"],
  "TypeScript": [/typescript/, "https://www.typescriptlang.org/docs/handbook/intro.html"],
  "React": [/\breact(\.?js)?\b(?! to| quick)/, "https://react.dev/learn"],
  "Angular": [/\bangular\b/, "https://angular.dev/tutorials"],
  "Vue": [/\bvue(\.?js)?\b/, "https://vuejs.org/tutorial/"],
  "HTML / CSS": [/\bhtml5?\b|\bcss3?\b/, "https://developer.mozilla.org/en-US/docs/Learn_web_development"],
  "PHP": [/\bphp\b|laravel/, "https://www.php.net/manual/en/tutorial.php"],
  "C++": [/c\+\+/, "https://www.learncpp.com/"],
  "C#": [/\bc#|\.net\b/, "https://learn.microsoft.com/en-us/dotnet/csharp/tour-of-csharp/"],
  "Go": [/\bgolang\b/, "https://go.dev/tour/"],
  "Rust": [/\brust\b/, "https://doc.rust-lang.org/book/"],
  "Kotlin / Android": [/\bkotlin\b|\bandroid\b/, "https://developer.android.com/courses"],
  "Swift / iOS": [/\bswift(ui)?\b|\bios\b/, "https://developer.apple.com/tutorials/swiftui"],
  "Git": [/\bgit\b|github|gitlab/, "https://learngitbranching.js.org/"],
  "Docker": [/\bdocker\b/, "https://docs.docker.com/get-started/"],
  "Kubernetes": [/kubernetes|\bk8s\b/, "https://kubernetes.io/docs/tutorials/kubernetes-basics/"],
  "Linux": [/\blinux\b|\bbash\b/, "https://labex.io/linuxjourney"],
  "AWS": [/\baws\b|amazon web services/, "https://skillbuilder.aws/"],
  "Azure": [/\bazure\b/, "https://learn.microsoft.com/en-us/training/azure/"],
  "Google Cloud": [/\bgcp\b|google cloud/, "https://www.skills.google/"],
  "CI/CD": [/\bci ?\/ ?cd\b|github actions|jenkins/, "https://docs.github.com/en/actions"],
  "Terraform": [/terraform/, "https://developer.hashicorp.com/terraform/tutorials"],
  "REST APIs": [/\bapis?\b|fastapi|restful/],
  "Machine learning": [/machine learning|maschinelles lernen|scikit|sklearn|xgboost/, "https://developers.google.com/machine-learning/crash-course"],
  "Deep learning": [/deep learning|pytorch|tensorflow|neural net|neuronale netz/, "https://docs.pytorch.org/tutorials/beginner/basics/intro.html"],
  "LLMs / generative AI": [/\bllms?\b|large language|generative (ai|ki)|\bgen ?ai\b|langchain|langgraph|\brag\b/, "https://huggingface.co/learn/llm-course/"],
  "AI tools": [/chatgpt|\bclaude\b|copilot|prompt engineering|prompting|(ai|ki)[- ]tools/, "https://www.elementsofai.com/", .5],
  "Computer vision": [/computer vision|bildverarbeitung|image processing|opencv/, "https://huggingface.co/learn/computer-vision-course/"],
  "NLP": [/\bnlp\b|natural language/, "https://huggingface.co/learn/llm-course/"],
  "pandas / NumPy": [/\bpandas\b|\bnumpy\b/, "https://pandas.pydata.org/docs/getting_started/"],
  "Spark / Databricks": [/\bspark\b|databricks/, "https://spark.apache.org/docs/latest/quick-start.html"],
  "Data pipelines (ETL)": [/\betl\b|data pipelines?|datenpipelines?|airflow|\bdbt\b/, "https://airflow.apache.org/docs/apache-airflow/stable/tutorial/"],
  "Power BI": [/power ?bi\b/, "https://learn.microsoft.com/en-us/training/powerplatform/power-bi"],
  "Tableau": [/\btableau\b/, "https://www.tableau.com/learn/training"],
  "Data analysis": [/data analy|datenanaly|datenauswert/, "https://www.kaggle.com/learn"],
  "Statistics": [/statisti[ck]|\bspss\b|\bstata\b/, "https://www.khanacademy.org/math/statistics-probability"],
  "n8n / Zapier / Make": [/\bn8n\b|zapier|make\.com/, "https://docs.n8n.io/courses/"],
  "MATLAB": [/matlab|simulink/, "https://matlabacademy.mathworks.com/"],
  "CAD": [/\bcad\b|solidworks|\bcatia\b|autocad|inventor\b|creo\b|siemens nx/, "https://www.freecad.org/"],
  "PLC / automation": [/\bsps\b|\bplc\b|tia portal|automatisierungstechnik/],
  "Embedded": [/embedded (system|software|linux|c\b|engineer|develop|entwickl|hardware)|microcontroller|mikrocontroller|firmware|arduino|raspberry/, "https://docs.arduino.cc/learn/"],
  "Electronics": [/elektronik|electronics|schaltplan|\bpcb\b|elektrotechnik|electrical engineering/],
  "Simulation (FEM / CFD)": [/\bfem\b|\bcfd\b|ansys|finite element|abaqus/],
  "Robotics (ROS)": [/\bros ?2?\b/, "https://docs.ros.org/"],
  "Quality management": [/qualitaetsmanag|quality management|six sigma|iso 9001/],
  "Lean / production": [/\blean\b|kaizen|produktionsplanung/],
  "Excel": [/\bexcel\b(?! (in|at|as)\b)/, "https://support.microsoft.com/en-us/excel", .5],
  "MS Office": [/ms.?office|microsoft office|office 365|microsoft 365|powerpoint|ms.?365/, "https://support.microsoft.com/en-us/powerpoint", .5],
  "SAP": [/\bsap\b/, "https://learning.sap.com/"],
  "Accounting": [/accounting|buchhalt|rechnungswesen|\bdatev\b|bilanz/],
  "Controlling": [/\bcontrolling\b/],
  "Financial modelling": [/financial model|\bvaluation|unternehmensbewertung|finanzmodell/],
  "Market research": [/market research|marktforschung|marktanalyse|market analys|wettbewerbsanalyse/],
  "Project management": [/project management|projektmanagement|projektleitung/],
  "Scrum / agile": [/\bscrum\b|\bagile?\b|kanban/, "https://scrumguides.org/"],
  "Jira / Confluence": [/\bjira\b|confluence/, "https://www.atlassian.com/software/jira/guides"],
  "Process design": [/prozessoptimierung|process (optimi|improve|design)|prozessmanagement|\bbpmn\b/],
  "CRM (HubSpot, Salesforce)": [/\bcrm\b|hubspot|salesforce|pipedrive/, "https://trailhead.salesforce.com/"],
  "Sales": [/cold call|kaltakquise|lead generation|leadgenerierung|\boutreach\b|verkaufserfahrung|sales experience/],
  "Customer service": [/customer (support|service|success)|kundenbetreuung|kundenservice|kundensupport/],
  "Social media": [/social.media|instagram|tiktok/],
  "Content writing": [/copywriting|content creation|content.?erstellung|texterstellung|redaktionell|\bblog/],
  "SEO": [/\bseo\b|suchmaschinenoptim/, "https://developers.google.com/search/docs/fundamentals/seo-starter-guide"],
  "Online ads": [/google ads|meta ads|performance marketing|paid (social|media|ads)/, "https://skillshop.withgoogle.com/"],
  "Web analytics": [/google analytics|\bga4\b|web.?analytics|matomo/, "https://skillshop.withgoogle.com/"],
  "Email marketing": [/newsletter|e-?mail.marketing|mailchimp|klaviyo/],
  "Shopify / WordPress": [/shopify|wordpress|webflow/, "https://learn.wordpress.org/"],
  "Figma": [/\bfigma\b/, "https://help.figma.com/"],
  "UX research": [/\bux\b|user research|usability/],
  "Adobe / graphic design": [/photoshop|illustrator|indesign|adobe creative|creative (suite|cloud)/, "https://helpx.adobe.com/photoshop/tutorials.html"],
  "Canva": [/\bcanva\b/, "https://www.canva.com/learn/", .5],
  "Video editing": [/video.?(schnitt|bearbeitung|edit|production|produktion)|premiere pro|after effects|capcut|davinci/],
  "Recruiting": [/active sourcing|bewerbermanagement|talent sourcing|recruiting(-| )?(erfahrung|tools|aktivitaet)|experience in recruiting/],
  "Lab work": [/laborerfahrung|laborarbeit|\blab (work|experience)|laboratory|\bpcr\b|hplc|zellkultur|cell culture/],
  "Photography": [/fotografi|photography|lightroom/],
  "Journalism": [/journalis/],
  "Translation": [/uebersetzung|\btranslation/],
  "Proofreading": [/lektorat|korrekturles|proofread/],
  "Office organisation": [/terminkoordin|terminplan|reiseplan|calendar management|travel (planning|arrange)|bueroorganisation|datenpflege|data entry|dateneingabe/],
  "Event planning": [/event.?(planung|organisation|management|planning)|veranstaltungs(planung|organisation)/],
  "Retail / till": [/kassier|kassentaetig|cash register|retail experience|erfahrung im (verkauf|einzelhandel)/],
  "Food service": [/servicekraft|barista|kellner|gesundheitszeugnis|erfahrung in der gastronomie/],
  "Driving licence (B)": [/fuehrerschein|driving licen[cs]e|driver.?s licen[cs]e/],
  "Warehouse": [/lagererfahrung|lagerlogistik|kommissionier|gabelstapler|staplerschein|forklift/],
  "Supply chain": [/supply.chain|incoterms|bestandsmanagement|inventory management/],
  "Purchasing": [/beschaffung|procurement|einkaufsprozess/],
  "Contracts": [/vertragsrecht|vertragspruef|vertragsmanage|contract (law|review|management|draft)/],
  "Data protection (GDPR)": [/dsgvo|\bgdpr\b|datenschutzrecht/, "https://gdpr-info.eu/"],
  "Legal research": [/juristische recherche|rechtsrecherche|legal research/],
  "BIM / Revit": [/\brevit\b|\bbim\b|archicad|allplan|vectorworks/, "https://www.autodesk.com/learn"],
  "Tenders (HOAI, VOB)": [/\bhoai\b|\bvob\b|leistungsverzeichnis/],
  "GIS": [/\bq?gis\b|arcgis/, "https://docs.qgis.org/latest/en/docs/training_manual/"],
  "Sustainability (ESG)": [/\besg\b|\bcsrd\b|nachhaltigkeitsbericht|sustainability report|life.?cycle assessment|oekobilanz/],
  "GMP / GLP": [/\bgmp\b|\bglp\b/],
  "Clinical studies": [/klinische\w* studie|clinical (trial|stud)/],
  "Patient care": [/patientenbetreu|pflegeerfahrung|patient care|grundpflege/],
  "First aid": [/erste.hilfe|first.aid/],
  "Teaching / tutoring": [/nachhilfe|unterrichtserfahrung|lehrerfahrung|tutoring|teaching experience/],
  "Working with children": [/arbeit mit kindern|kinderbetreuung|jugendarbeit|working with children/],
  "Scientific writing": [/wissenschaftliche\w* (schreib|arbeit)|scientific writing|literaturrecherche|literature review/],
  "Surveys / interviews": [/umfragen\b|fragebogen|qualitative (interview|forschung|research)|user interviews/],
  "French": [/\bfrench\b|franzoesisch/],
  "Dutch": [/\bdutch\b|niederlaendisch/],
  "Spanish": [/\bspanish\b|spanisch/],
  "Italian": [/\bitalian\b|italienisch/],
  "Polish": [/polnisch|polish (language|speak|skills)|fluent (in )?polish/],
  "Turkish": [/\bturkish\b|tuerkisch/],
  "Russian": [/\brussian\b|russisch/],
  "Arabic": [/\barabic\b|arabisch/],
  "Chinese": [/\bmandarin\b|\bchinese\b|chinesisch/],
};

export const norm = s => String(s).normalize("NFC").toLowerCase()
  .replace(/[äöüß]/g, c => ({ ä: "ae", ö: "oe", ü: "ue", ß: "ss" })[c])
  .normalize("NFD").replace(/\p{M}/gu, "").replace(/[\u2010-\u2014]/g, "-").replace(/[ \t\u00a0]+/g, " ");

const hits = (rules, text) => Object.keys(rules).filter(k => (rules[k][0] ?? rules[k]).test(text));

export const findSkills = text => hits(SKILLS, norm(text));

export function findKinds(title, types = []) {
  const t = norm(title), found = hits(KIND_RULES, t);
  if (/umschulung|^ausbildung|\bazubi|initiativbewerbung|unsolicited|speculative application/.test(t)) return []; // not a student job, or not an open one
  if (found.length) return SENIOR.test(t) && !/ws|intern|thesis/.test(found) ? [] : found;
  const byType = hits(KIND_RULES, norm(types.join(" ; ").replace(/student college/i, "werkstudent").replace(/\bstudent\b/i, "werkstudent")));
  return SENIOR.test(t) ? [] : byType.slice(0, 1);
}

export function findAreas(title, tags = []) {
  const found = hits(AREA_RULES, norm(title));
  const all = found.length ? found : hits(AREA_RULES, norm(tags.join(" ; ")));
  return all.length ? all : ["other"];
}

const LANG = String.raw`(?:deutsch(?!land)\w*|german(?!y| (?:market|compan|start|custom|econom|engin|law|tax|speaking (?:market|countr))))`;
const GAP = String.raw`(?:(?!englis|basic|grundkennt)[^.;:\n]){0,45}?`;
const OPTIONAL = new RegExp(`${LANG}${GAP}(von vorteil|wuenschenswert|\\bplus\\b|nice.to.have|advantage|beneficial|bonus|not (required|necessary|needed)|kein muss|nicht (erforderlich|notwendig))`);
const CEFR = new RegExp(`${LANG}[^.;\\n]{0,45}?\\b([abc][12])\\b`);
const CEFR_BEFORE = new RegExp(`\\b([abc][12])[- ](?:level |niveau )?(?:in )?${LANG}`);
const STRONG = String.raw`(?:sehr gut|fliessend|(?:verhandlungs|konversations)sicher|exzellent|hervorragend|ausgezeichnet|einwandfrei|muttersprach|native|fluen|very good|excellent|proficien|business.level|strong command)\w*`;
const FLUENT = new RegExp(`${STRONG}${GAP}${LANG}|${LANG}${GAP}${STRONG}|${STRONG} (\\w+ ){0,4}englis\\w*(kenntnisse)? (and|und|&) ${LANG}`);
const FAIR = new RegExp(`deutschkenntnis|gut\\w* deutsch|(good|command of|knowledge of) german|(english|englisch) (and|und|&) (german|deutsch)\\b|german (language )?skills|deutsch (und englisch )?in wort|(speak|spoken|written)${GAP}${LANG}|du sprichst${GAP}${LANG}|german[- ]speaking|deutschsprachig`);
const cefr = code => "a1a2b1b2c1c2".indexOf(code) / 2 + 1;
const count = (text, re) => (text.match(re) || []).length;

// The German an ad needs: level 0 to 6, and how we know ("asked", "optional", "implied", "none").
export function germanNeeded(text) {
  const t = norm(text), exact = t.match(CEFR) || t.match(CEFR_BEFORE);
  if (OPTIONAL.test(t)) return [0, "optional"];
  if (exact) return [cefr(exact[1]), "asked"];
  if (FLUENT.test(t)) return [5, "asked"];
  if (FAIR.test(t)) return [4, "asked"];
  return count(t, /\b(und|der|die|mit|wir|du|fuer|bei)\b/g) > count(t, /\b(and|the|with|we|you|for|at)\b/g) ? [4, "implied"] : [0, "none"];
}

// The German level written in a CV, or null.
export function germanInCv(text) {
  const t = norm(text), exact = t.match(CEFR) || t.match(CEFR_BEFORE);
  return exact ? cefr(exact[1]) : new RegExp(`(deutsch|german)[^\\n]{0,12}(muttersprach|native)`).test(t) ? 6 : null;
}

export const readAd = (title, text, types, tags) => {
  const [g, gw] = germanNeeded(`${title}.\n${text}`);
  return { k: findKinds(title, types), a: findAreas(title, tags), s: findSkills(`${title}\n${text}`), g, gw,
    m: /pflichtpraktik|mandatory internship|compulsory internship/.test(norm(`${title} ${text}`)) };
};

const weight = s => SKILLS[s]?.[2] ?? 1;
const sum = list => list.reduce((n, s) => n + weight(s), 0);

// 55 points for skills, 30 for the career area, 15 for German. The +1 keeps an ad that names one skill from scoring full marks.
export function score(job, me) {
  const have = job.s.filter(s => me.skills.has(s)), short = job.g - me.german;
  const parts = [Math.round(55 * (job.s.length ? sum(have) / (sum(job.s) + 1) : .3)), job.a.some(a => me.areas.has(a)) ? 30 : 0, short <= 0 ? 15 : short === 1 ? 7 : 0];
  const all = parts[0] + parts[1] + parts[2];
  const points = short > 1 ? Math.min(all, 40) : all; // skills do not help if the language is out of reach for now
  return { job, points, parts, have, miss: job.s.filter(s => !me.skills.has(s)), short, good: points >= GOOD && short <= 0 };
}

export const rank = (jobs, me) => jobs.filter(j => j.k.some(k => me.kinds.has(k)) && j.a.some(a => me.areas.has(a)))
  .map(j => score(j, me)).sort((x, y) => y.points - x.points || (x.job.d < y.job.d ? 1 : -1));

// Jobs outside the chosen areas that already ask for two or more of the student's skills.
export const nearby = (jobs, me) => jobs.filter(j => j.k.some(k => me.kinds.has(k)) && !j.a.some(a => me.areas.has(a)) && j.g <= me.german)
  .map(j => score(j, { ...me, areas: new Set(j.a) })).filter(r => sum(r.have) >= 2).sort((x, y) => sum(y.have) - sum(x.have));

const SEARCH = { ws: "Werkstudent", intern: "Praktikum", thesis: "Masterarbeit", side: "Minijob", junior: "Junior",
  it: "Softwareentwicklung", data: "Data", eng: "Ingenieurwesen", arch: "Architektur", env: "Energie", sci: "Labor", health: "Gesundheit", fin: "Finance", biz: "Projektmanagement",
  adm: "Büro", law: "Recht", hr: "HR", mkt: "Marketing", media: "Redaktion", des: "Design", edu: "Bildung", hosp: "Event", log: "Logistik" };

const SEARCH_ENGLISH = { ws: "Working student", intern: "Internship", thesis: "Master thesis", side: "Student job English", junior: "Junior",
  it: "Software", data: "Data", eng: "Engineering", arch: "Architecture", env: "Energy", sci: "Laboratory", health: "Health", fin: "Finance", biz: "Project management",
  adm: "Office", law: "Legal", hr: "HR", mkt: "Marketing", media: "Content", des: "Design", edu: "Education", hosp: "Events", log: "Supply chain" };

// Below B2 the words are English, because an English title usually means an English ad. Search words for other job portals: type of job plus area, and type of job plus the student's most wanted skills.
export function searchWords(me, ranked) {
  const words = me.german < 4 ? SEARCH_ENGLISH : SEARCH, wanted = s => ranked.filter(r => r.have.includes(s)).length;
  const skills = [...me.skills].filter(s => weight(s) === 1 && !/[/(]/.test(s)).sort((a, b) => wanted(b) - wanted(a)).slice(0, 3);
  const suits = a => sum(ranked.filter(r => r.job.a.includes(a)).flatMap(r => r.have));
  const areas = [...me.areas].filter(a => words[a]).sort((a, b) => suits(b) - suits(a)).slice(0, 2).map(a => words[a]);
  return [...me.kinds].slice(0, 2).flatMap(k => [...areas, ...skills].map(x => `${words[k]} ${x}`)).slice(0, 8);
}

// What to learn: how many ads ask for each missing skill, and how many more jobs would become a good fit with it.
export function advise(ranked, me) {
  const open = ranked.filter(r => r.short < 2), asked = {};
  for (const r of open) for (const s of r.miss) (asked[s] ??= []).push(r);
  const list = Object.entries(asked).map(([skill, rs]) => ({ skill, asked: rs.length, link: SKILLS[skill][1],
    unlocks: rs.filter(r => !r.good && score(r.job, { ...me, skills: new Set(me.skills).add(skill) }).good).length }))
    .sort((x, y) => y.unlocks * 2 + y.asked - x.unlocks * 2 - x.asked);
  const blocked = ranked.filter(r => r.short > 0);
  return { next: list.filter(x => x.asked > 1).slice(0, 3), later: list.filter(x => x.asked === 1).slice(-6).map(x => x.skill),
    more: list.slice(0, 12).map(x => x.skill), open: open.length, german: blocked.length };
}

// The career areas whose ads ask most often for these skills. Used when a student has not chosen any.
export function suggestAreas(skills, jobs) {
  const value = Object.keys(AREAS).filter(a => a !== "other").map(a => {
    const ads = jobs.filter(j => j.a.includes(a) && j.s.length);
    return [a, ads.length < 3 ? 0 : ads.reduce((n, j) => n + sum(j.s.filter(s => skills.has(s))) / (sum(j.s) + 1), 0) / Math.sqrt(ads.length + 20)];
  }).sort((x, y) => y[1] - x[1]);
  return new Set(value.filter(([, v], i) => i < 3 && v > 0 && v >= value[0][1] * .6).map(([a]) => a));
}
