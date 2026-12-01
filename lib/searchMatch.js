// Matching for the site search (header box and /search page). Works on the entries from
// lib/searchIndex.js. Every word typed must match a word of the entry — as the start of it
// ("hos" → hostel) or, for longer words, with one typo ("hostal" → hostel).

export const TYPES = {
  page: { label: "Pages", icon: "ri-file-list-3-line" },
  dept: { label: "Departments", icon: "ri-building-2-line" },
  people: { label: "People", icon: "ri-user-3-line" },
  event: { label: "Events & News", icon: "ri-calendar-event-line" },
  research: { label: "Research", icon: "ri-flask-line" },
  doc: { label: "Documents", icon: "ri-file-pdf-2-line" },
};
export const TYPE_ORDER = ["page", "dept", "event", "people", "research", "doc"];

// Short names people type for a department.
const ALIASES = {
  cse: "computer science engineering",
  ece: "electronics communication engineering",
  eee: "electrical electronics engineering",
  mech: "mechanical engineering",
  it: "information technology",
  aiml: "artificial intelligence machine learning",
  aids: "artificial intelligence data science",
  ai: "artificial intelligence",
  ml: "machine learning",
  mba: "master business administration",
  maths: "mathematics",
  hod: "head department",
};

const STOP = new Set(["the", "of", "and", "in", "for", "a", "an", "to", "at", "on", "with", "&"]);

export function normalize(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9஀-௿]+/g, " ")
    .trim();
}

export function tokens(s) {
  return normalize(s).split(" ").filter((w) => w && !STOP.has(w));
}

// Edit distance of at most one (insert, delete, change or swap two letters next to each other).
function withinOne(a, b) {
  if (a === b) return true;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0;
  while (i < la && i < lb && a[i] === b[i]) i++;
  if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

// How well one typed word matches a word list: 3 whole word, 2 start of a word, 1 typo, 0 none.
// Numbers must match exactly or as a start ("202" → 2025), never as a typo (2023 ≠ 2025).
function wordScore(q, words, allowPrefix = true, allowTypo = true) {
  const typo = allowTypo && q.length >= 4 && !/\d/.test(q);
  let best = 0;
  for (const w of words) {
    if (w === q || (q.length > 3 && (w + "s" === q || q + "s" === w))) return 3; // also student ↔ students
    if (best < 2 && allowPrefix && w.startsWith(q)) best = 2;
    else if (!best && typo && (withinOne(q, w) || (w.length > q.length && withinOne(q, w.slice(0, q.length))))) best = 1;
  }
  return best;
}

// Prepares the index once: the words of each entry's title and of the rest.
export function prepare(entries) {
  return entries.map((e) => ({
    ...e,
    _title: tokens(e.t),
    _rest: tokens(`${e.s} ${e.x || ""}`),
    _norm: normalize(e.t),
  }));
}

// The query's words; a department short name ("cse") also counts as its full name.
function queryWords(query) {
  return tokens(query).map((w) => [w, ...(ALIASES[w] ? [ALIASES[w]] : [])]);
}

// strict: the typed word is a whole word somewhere in the index, so it is not read as a
// typo, and in an entry's details (not its title) only that whole word counts — "bus"
// finds Transport, not every "Business" department item.
function score(entry, words, phrase, strict) {
  let total = 0;
  for (let n = 0; n < words.length; n++) {
    let best = 0;
    for (const option of words[n]) {
      const parts = option.split(" ");
      // A short name matches when all words of its full name are in the title (e.g. "cse").
      const s =
        parts.length > 1
          ? parts.every((p) => wordScore(p, entry._title) >= 2) ? 7 : parts.every((p) => wordScore(p, entry._rest) === 3) ? 2 : 0
          : Math.max(wordScore(option, entry._title, true, !strict[n]) * 2, wordScore(option, entry._rest, !strict[n], !strict[n]));
      if (s > best) best = s;
    }
    if (!best) return 0;
    total += best;
  }
  // The words typed together, as whole words in the title ("student hostel").
  if (phrase && (" " + entry._norm + " ").includes(" " + phrase + " ")) total += entry._norm.startsWith(phrase) ? 4 : 2;
  else if (phrase.length >= 3 && entry._norm.startsWith(phrase)) total += 2;
  // Whole pages (a department, Hostel…) before the many smaller items on them.
  if ((entry.k === "page" || entry.k === "dept") && entry.u.startsWith("/") && !entry.u.includes("#")) total += 3;
  return total;
}

function run(prepared, words, phrase) {
  const strict = words.map(([w]) => prepared.some((e) => e._title.includes(w) || e._rest.includes(w)));
  const hits = [];
  for (const e of prepared) {
    const s = score(e, words, phrase, strict);
    if (s) hits.push([s, e]);
  }
  return hits;
}

// Matching entries, best first.
export function search(prepared, query, limit = 200) {
  const words = queryWords(query);
  if (!words.length) return [];
  const phrase = normalize(query);
  let hits = run(prepared, words, phrase);
  // Words typed apart that are written as one ("anti ragging" → Antiragging).
  if (words.length > 1) {
    const joined = words.map(([w]) => w).join("");
    const seen = new Set(hits.map(([, e]) => e));
    for (const hit of run(prepared, [[joined]], joined)) if (!seen.has(hit[1])) hits.push(hit);
  }
  hits.sort((a, b) => b[0] - a[0] || a[1].t.length - b[1].t.length);
  return hits.slice(0, limit).map(([, e]) => e);
}

// Results grouped by type, in TYPE_ORDER, at most `perType` each.
export function groupResults(results, perType = Infinity) {
  const groups = {};
  for (const r of results) (groups[r.k] ||= []).push(r);
  return TYPE_ORDER.filter((k) => groups[k]).map((k) => ({ type: k, items: groups[k].slice(0, perType), total: groups[k].length }));
}

// The index, loaded once per page visit and shared by every search box.
let loading = null;
export function loadIndex() {
  if (!loading) {
    loading = fetch("/api/search-index")
      .then((r) => (r.ok ? r.json() : { entries: [] }))
      .then((d) => prepare(Array.isArray(d.entries) ? d.entries : []))
      .catch(() => {
        loading = null; // try again next time
        return [];
      });
  }
  return loading;
}

// Full addresses are files in WordPress (admin.tjsec.ac.in) or other sites; the site's
// own pages are kept as paths ("/contact").
export function isExternal(url) {
  return /^https?:\/\//i.test(url);
}
