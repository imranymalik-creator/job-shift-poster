// Adzuna India test fetch: AT MOST 25 calls (free test limit). Stops at the first error, no retries.
// Output: out/adzuna-test.json (jobs) + out/adzuna-log.json (one line per call). Research/count only, not shown to users.
import fs from "fs";
const ID = process.env.ADZUNA_APP_ID, KEY = process.env.ADZUNA_APP_KEY, MAX = 25;
if (!ID || !KEY) { console.error("missing ADZUNA_APP_ID / ADZUNA_APP_KEY"); process.exit(1); }
const Q = [["staff nurse",1],["staff nurse",2],["nursing",1],["medical officer",1],["doctor MBBS",1],["pharmacist",1],["lab technician",1],["patient care",1],
  ["draftsman",1],["autocad",1],["site engineer civil",1],["production engineer",1],["quality engineer",1],["graduate trainee",1],["fresher",1],
  ["general manager",1],["vice president",1],["regional manager",1],["accountant",1],["teacher",1],["relationship manager",1],["sales executive",1],
  ["customer support",1],["hr executive",1],["electrician",1]].slice(0, MAX);
const jobs = [], log = []; fs.mkdirSync("out", { recursive: true });
for (const [what, page] of Q) {
  const u = `https://api.adzuna.com/v1/api/jobs/in/search/${page}?app_id=${encodeURIComponent(ID)}&app_key=${encodeURIComponent(KEY)}&results_per_page=50&what=${encodeURIComponent(what)}&content-type=application/json`;
  let r, j = null;
  try { r = await fetch(u, { headers: { Accept: "application/json" } }); j = await r.json().catch(() => null); }
  catch (e) { log.push({ what, page, error: String(e.message || e) }); break; }
  log.push({ what, page, status: r.status, count: j && j.count, got: j && j.results ? j.results.length : 0 });
  console.log(what, page, r.status, j && j.count, j && j.results ? j.results.length : 0);
  if (!r.ok || !j || !Array.isArray(j.results)) break;
  for (const x of j.results) jobs.push({ q: what, id: x.id, t: x.title, c: x.company && x.company.display_name, l: x.location && x.location.display_name,
    area: x.location && x.location.area, d: x.created, cat: x.category && x.category.label, ymin: x.salary_min, ymax: x.salary_max,
    pred: x.salary_is_predicted, ct: x.contract_time, ctype: x.contract_type, u: x.redirect_url, tx: (x.description || "").slice(0, 600) });
}
fs.writeFileSync("out/adzuna-test.json", JSON.stringify(jobs)); fs.writeFileSync("out/adzuna-log.json", JSON.stringify(log, null, 1));
console.log("calls", log.length, "jobs", jobs.length);
