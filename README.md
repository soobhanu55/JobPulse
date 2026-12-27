# JobPulse

**Student jobs in Germany, from many sites in one place.** Type a job or pick a field and see about 1,000 current ads. Add your CV if you like, and see which jobs suit you, what is missing and what to learn next. Free, no account, and the CV never leaves your device.

**[Open JobPulse](https://jobpulse-students.vercel.app)**

[![JobPulse showing jobs with a score, matching skills and what to learn next](docs/screenshot.png)](https://jobpulse-students.vercel.app)

I built this after applying to hundreds of student jobs myself. Most of the time went into finding out, ad by ad, whether I could apply at all.

## What it does

- Shows working student jobs, internships, theses, side jobs and first jobs in Germany **from the last 30 days**, in 18 career areas from law to logistics
- With a CV, scores each job from 0 to 100 and says why: skills you have, skills you miss, German and English level
- Lists the words of each ad that belong in a CV for it, with or without your CV: the job title, skills exactly as the ad writes them, tasks, fields of study and ways of working. With a CV it marks the ones already there, and one click copies the rest
- Counts which missing skill would open the most jobs, and links to a page to start learning it
- Compares an updated CV with the one before: "Good fits went from 3 to 9"
- Works without a CV: every search shows the matching jobs, and a CV adds the scores
- Finds jobs for a typed wish such as "cybersecurity" or "lab work", or for chosen fields
- Checks German and English, so students who speak only one of them see what they can do
- Sorts jobs into "good fit", "learn a little first", "other fields" and "more language needed", and names the missing skills
- Suggests search words for other job portals, and checks any job ad you paste

## How it works

```
Arbeitnow + company sites -> collect.js (once a day) -> site/jobs.json -> your browser <- your CV
```

There is no server that receives data. The browser reads the CV (`site/cv.js`) and does the matching (`site/match.js`). The collector uses the same matching file, so an ad in the list and an ad you paste are read by the same rules.

**Sources.** Arbeitnow's free job feed, and the public job lists of the companies in `companies.json`, which use Personio, Greenhouse, Ashby, Lever or Recruitee, and the career sites in `careers.js`, such as Fraunhofer, DLR and Mercedes-Benz. Every job links to the original page. To add a company, add its short name from the job page address. The collector asks slowly, one company at a time, and leaves out sites that block programs or forbid them.

**Why not LinkedIn, Indeed or StepStone?** Their terms do not allow copying jobs to another site. The search words and the paste box cover them instead.

**Dates.** The feed shows an old ad as new when it is imported again. In a sample of 12 student jobs, 5 were up to 7 weeks old. The collector therefore checks the real date on each ad's own page and drops the old ones.

**Score.** 55 points for skills, 30 for the field you want, 15 for German and English. A job that needs more of a language than you have is never a good fit, and two or more levels above yours caps it at 40. I chose these weights by hand. They have not been tested against real hiring results.

## Privacy and security

- The CV is not uploaded or stored. Only if you tick "Remember", your browser keeps your skills, areas, job types, language levels and the job you typed.
- The security policy in `vercel.json` stops the page from connecting to any other site.
- No cookies, no tracking, no files from other companies. The PDF reader and the font are part of this repo.

## Limits

- Only the sources above, so many jobs are missing. A job that is a few weeks old may already be filled. Arbeitnow has many tech, business and marketing jobs, but few in law, teaching or science.
- Skills and German levels are found by word rules. They miss unusual wording and sometimes count a skill the ad only mentions.
- The CV words come from the same rules and a hand-checked list. In a test on 1,009 ads, 805 gave six words or more and 7 gave none. It is not an "ATS score": every company uses different software, so nobody outside can calculate one.
- Scanned CVs have no text to read. You can type your skills instead.

## Run it

Needs Node 24. There is nothing to install.

```bash
npm start          # http://localhost:4173
npm test
npm run collect    # refresh the job list
```

[`research/`](research/) holds the analysis this project started with: what 184 German AI and data student jobs really ask for.

Jobs from [Arbeitnow](https://www.arbeitnow.com/). PDF reader: [PDF.js](https://mozilla.github.io/pdf.js/) (Apache 2.0). Font: [Archivo](https://github.com/Omnibus-Type/Archivo).

© 2026 Bhanu Prakash. You are welcome to read the code and learn from it. Please ask me before you reuse it. PDF.js and the Archivo font have their own licences.
