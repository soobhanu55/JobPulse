# JobPulse

**Student jobs in Germany, from many sites in one place.** Type a job or pick a field and see more than 3,000 current ads from about 1,000 companies. Add your CV if you like, and see which jobs suit you, what is missing and what to learn next. Free, no account, and the CV never leaves your device.

**[Open JobPulse](https://jobpulse-students.vercel.app)**

[![The front page: a map of Germany made of open jobs, next to the search](docs/screenshot.png)](https://jobpulse-students.vercel.app)

I built this after applying to hundreds of student jobs myself. Most of the time went into finding out, ad by ad, whether I could apply at all. The idea came from [Nithya Prakash](https://github.com/nithya-prakash) and me together, and many of the features started as her suggestions.

## What it does

- Shows working student jobs, internships, theses, side jobs and first jobs in Germany **from the last 30 days**, in 18 career areas from law to logistics
- Opens with a map of Germany built from the jobs themselves: every bead is one open ad, cities become towers, chosen fields light up, the state below the mouse rises out of the map, and a click on a city or a state flies into it and shows its jobs. The jobs and the rising state are drawn with plain WebGL and stand on a plate that CSS turns in 3D; it uses fewer pixels on slow devices, and the site works the same without it
- With a CV, scores each job from 0 to 100 and says why: skills you have, skills you miss, German and English level
- Lists the words of each ad that belong in a CV for it, with or without your CV: the job title, skills exactly as the ad writes them, tasks, fields of study and ways of working. With a CV it marks the ones already there, and one click copies the rest
- Counts which missing skill would open the most jobs, and links to a page to start learning it
- Checks a changed CV against one ad: "5 of 6 words of this ad are in your CV. Before: 2."
- Keeps a list of saved jobs, marks where you applied, and suggests a follow-up after 10 days without a reply. It opens from every page, and one click deletes it
- Shows which jobs are new since your last visit
- Compares an updated CV with the one before: "Good fits went from 3 to 9"
- Works without a CV: every search shows the matching jobs, and those above your German or English level get their own group. A CV adds the scores
- Finds jobs for a typed wish such as "cybersecurity", "marketing Berlin" or a company name, or for chosen fields
- Checks German and English, so students who speak only one of them see what they can do. A third language can be added too, and its jobs can be filtered
- Sorts jobs into "good fit", "learn a little first", "other fields" and "more language needed", and names the missing skills
- Checks any job posting you paste

## How it works

```
Arbeitnow + company sites -> collect.js (every 2 hours) -> site/jobs.json -> your browser <- your CV
```

There is no server that receives data. The browser reads the CV (`site/cv.js`) and does the matching (`site/match.js`). The collector uses the same matching file, so an ad in the list and an ad you paste are read by the same rules.

**Sources.** Arbeitnow's free job feed, and the public job lists of the companies in `companies.json`, which use Personio, Greenhouse, Ashby, Lever, Recruitee, Workable or softgarden, and the career sites in `careers.js` and `careers.json`, such as Fraunhofer, DLR, Mercedes-Benz, Volkswagen and IVECO. I checked about 28,000 company job lists and kept the roughly 2,900 that had student jobs in Germany. The addresses came from [ats-scrapers](https://github.com/kalil0321/ats-scrapers) (MIT). Every job links to the original page. To add a company, add its short name from the job page address. The collector asks slowly, one company at a time, and leaves out sites that block programs or forbid them.

**Why not LinkedIn, Indeed or StepStone?** Their terms do not allow copying jobs to another site. You can paste an ad from there, and JobPulse checks it.

**Dates.** The feed shows an old ad as new when it is imported again. In a sample of 12 student jobs, 5 were up to 7 weeks old. The collector therefore checks the real date on each ad's own page and drops the old ones.

**Score.** 55 points for skills, 30 for the field you want, 15 for German and English. A job that needs more of a language than you have is never a good fit, and two or more levels above yours caps it at 40. I chose these weights by hand. They have not been tested against real hiring results.

## Privacy and security

- The CV is not uploaded or stored. Only if you tick "Remember me", your browser keeps your skills, areas, job types, language levels, the job you typed and which jobs you have seen. Jobs you save in My list stay in your browser too.
- The security policy in `vercel.json` stops the page from connecting to any other site.
- No cookies and no files from other companies. Vercel counts the visits without cookies and without recognising anyone; the privacy page explains it. The PDF reader and the font are part of this repo.

## Limits

- Only the sources above, so many jobs are missing. GitHub runs the updates about every two hours, so a new ad can take a while to appear. Some career sites give no date, and those jobs are shown without one. A job that is a few weeks old may already be filled. Arbeitnow has many tech, business and marketing jobs, but few in law, teaching or science.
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

Jobs from [Arbeitnow](https://www.arbeitnow.com/). State and country borders: [Natural Earth](https://www.naturalearthdata.com/) (public domain). PDF reader: [PDF.js](https://mozilla.github.io/pdf.js/) (Apache 2.0). Font: [Archivo](https://github.com/Omnibus-Type/Archivo).

## Copyright

© 2026 Bhanu Prakash. All rights reserved. You are welcome to read the code and learn from it. You may not copy, change or publish it, or the design and texts, without my written permission. PDF.js and the Archivo font have their own licences.
