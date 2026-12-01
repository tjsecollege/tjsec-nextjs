// Builds the site search index (served by app/api/search-index/route.js): every page in the
// menu plus the content kept in WordPress — departments and their sections, people, events,
// news, the gallery, notices and documents. Each source is read on its own, so one that
// fails is simply left out.
//
// Entry: { k: type, t: title, s: where / context, u: link, x?: extra words to match }
// Types: page, dept, people, event, research, doc (labels and icons: lib/searchMatch.js).

import fs from "fs";
import path from "path";
import {
  getAcademicCalendar,
  getAboutPage,
  getAnnualAccounts,
  getApprovals,
  getCoe,
  getDepartment,
  getEvents,
  getGallery,
  getHome,
  getMandatoryDisclosure,
  getMous,
  getPosts,
  getRegulations,
  getShDepartment,
} from "./wordpress";
import { emptyPages } from "./menuLinks";

const DEPARTMENTS = ["cse", "aiml", "ece", "eee", "mech", "it", "aids", "me-cse", "me-vlsi", "mba"];
const SH_DEPARTMENTS = ["english", "tamil", "maths", "physics", "chemistry"];

// Extra words people may type for a page (matched as well as its menu name).
const PAGE_WORDS = {
  "/campus-life/student-hostel": "hostel hostels boys girls mess room stay accommodation warden",
  "/campus-life/transport": "bus buses route routes transport van driver",
  "/campus-life/library": "library books nptel e-resources delnet",
  "/campus-life/canteen": "canteen food snacks",
  "/campus-life/medical-centre": "medical doctor first aid health",
  "/campus-life/sports-fitness": "sports games ground fitness gym",
  "/campus-life/scholarship": "scholarship scholarships nsp fee concession",
  "/campus-life/gallery": "gallery photos videos",
  "/academics/controller-of-examinations": "coe exam exams examination results timetable hall ticket",
  "/academics/academic-calendar": "calendar holidays semester",
  "/placements": "placement placements jobs recruiters companies cdc career",
  "/contact": "contact phone address email location map",
  "/programmes-offered": "courses programmes programs ug pg degrees",
  "/mandatory-disclosure": "mandatory disclosure rti",
  "/events": "events upcoming hackathon symposium",
  "/blog": "news blog articles",
  "/about/committees": "committee committees anti ragging grievance",
  "/iqac/nirf": "nirf ranking",
  "/iqac/naac": "naac accreditation ssr",
};

const clean = (s) => String(s || "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/&#8211;|&ndash;/g, "–").replace(/&#8217;/g, "’").replace(/\s+/g, " ").trim();
const list = (v) => (Array.isArray(v) ? v : []);
const short = (s, n = 110) => {
  const t = clean(s);
  return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "") + "…" : t;
};

// Clearer names for menu items whose text only makes sense under their menu.
const PAGE_TITLES = {
  "/industry-interface/about": "About Industry Interface",
  "/academics/faculty": "Faculty (All Departments)",
  "/research/publications": "Research Publications",
  "/research/patents": "Research Patents",
  "/campus-life/canteen": "Canteen",
  "/iqac/innovation-cell": "Innovation Cell",
  "/mandatory-disclosure": "Mandatory Disclosure",
};

// Pages that are not in the header menu.
const EXTRA_PAGES = [
  { k: "page", t: "Admissions – Application Form", s: "Admissions Open 2027-2028", u: "/#contact", x: "admission admissions apply application form enquiry join tnea 1241" },
  { k: "page", t: "Blog & News", s: "Page", u: "/blog", x: "news blog articles" },
];

// Menu pages: every internal link in the header, named by its menu text.
function menuPages() {
  const html = fs.readFileSync(path.join(process.cwd(), "content", "header.html"), "utf8");
  const seen = new Map();
  for (const m of html.matchAll(/<a\s[^>]*href="(\/[^"#]*)"[^>]*>([\s\S]*?)<\/a>/g)) {
    const url = m[1];
    const title = clean(m[2]);
    if (!title || url === "/" || seen.has(url)) continue;
    seen.set(url, title);
  }
  return [...seen].map(([u, t]) => ({
    k: u.startsWith("/departments/") ? "dept" : "page",
    t: PAGE_TITLES[u] || t,
    s: u.startsWith("/departments/") ? "Department" : "Page",
    u,
    x: PAGE_WORDS[u] || "",
  }));
}

// A department's own content, each linked to its section on the department page.
function departmentEntries(slug, d) {
  const name = d.title || slug.toUpperCase();
  const at = (anchor) => `/departments/${slug}#${anchor}`;
  const out = [];
  const add = (k, rows, anchor, label, title, sub) =>
    list(rows).forEach((r) => {
      const t = clean(title(r));
      if (t) out.push({ k, t: short(t, 140), s: `${label} · ${name}`, u: at(anchor), x: sub ? clean(sub(r)) : "" });
    });
  add("people", d.faculty, "faculty", "Faculty", (r) => r.name, (r) => r.designation);
  add("people", d.non_teaching, "staff", "Non-Teaching Staff", (r) => r.name, (r) => r.designation);
  if (d.hod_name) out.push({ k: "people", t: clean(d.hod_name), s: `Head of Department · ${name}`, u: at("hod"), x: "hod head" });
  add("dept", d.labs, "facilities", "Laboratory", (r) => r.name);
  add("event", d.conferences, "conferences", "Conference", (r) => r.title);
  add("event", d.fdp_workshops, "fdp-workshop", "Guest Lecture / FDP / Workshop", (r) => r.title);
  add("event", d.value_added_courses, "value-added-course", "Value Added Course", (r) => r.title);
  add("event", d.symposiums, "symposium", "Symposium", (r) => r.title);
  add("event", d.seminars, "seminars", "Seminar / Activity", (r) => r.title);
  add("event", d.industry_visits, "industry-visits", "Industry Visit", (r) => r.title);
  add("event", d.alumni_interactions, "alumni", "Alumni Interaction", (r) => r.title);
  add("event", d.co_curricular, "co-curricular", "Co-Curricular", (r) => r.title);
  add("event", d.extra_curricular, "extra-curricular", "Extra-Curricular", (r) => r.title);
  add("event", d.faculty_achievements, "faculty-achievements", "Faculty Achievement", (r) => r.title);
  add("event", d.student_achievement_cards, "students-achievements", "Student Achievement", (r) => r.title);
  add("research", d.publications, "publication", "Publication", (r) => r.title, (r) => `${r.authors || ""} ${r.published_in || ""}`);
  add("research", d.patents, "patent", "Patent", (r) => r.title, (r) => r.inventors || "");
  add("research", d.books, "books-chapters", "Book / Chapter", (r) => r.title, (r) => r.authors || "");
  add("dept", d.mous, "mou", "MoU", (r) => r.company);
  add("dept", d.internships, "internships", "Internship", (r) => r.organisation);
  add("people", d.placed_students, "placed-students", "Placed Student", (r) => r.name, (r) => r.company);
  return out;
}

// Category → document lists (Approvals, Mandatory Disclosure, MoUs, Annual Accounts).
function categoryDocEntries(cats, page, pageUrl) {
  const out = [];
  for (const c of list(cats)) {
    for (const doc of list(c.docs)) {
      out.push({ k: "doc", t: [c.title || c.label, doc.tab].filter(Boolean).join(" – "), s: page, u: doc.url, x: pageUrl });
    }
  }
  return out;
}

async function safely(task) {
  try {
    return (await task()) || [];
  } catch {
    return [];
  }
}

export async function buildSearchIndex() {
  const groups = await Promise.all([
    safely(async () => [...menuPages(), ...EXTRA_PAGES]),
    ...DEPARTMENTS.map((slug) => safely(async () => {
      const d = await getDepartment(slug);
      return d ? departmentEntries(slug, d) : [];
    })),
    ...SH_DEPARTMENTS.map((slug) => safely(async () => {
      const d = await getShDepartment(slug);
      if (!d) return [];
      const name = d.title || slug;
      return list(d.faculty).filter((f) => f.name).map((f) => ({ k: "people", t: clean(f.name), s: `Faculty · ${name}`, u: `/departments/${slug}`, x: clean(f.designation) }));
    })),
    safely(async () => {
      const { upcoming, past } = await getEvents();
      return [...upcoming, ...past].map((e) => ({ k: "event", t: e.title, s: "Event" + (e.startDate ? ` · ${e.startDate.slice(0, 4)}` : ""), u: `/events#${e.id}`, x: short(e.description, 200) }));
    }),
    safely(async () => (await getPosts()).map((p) => ({ k: "event", t: p.title, s: "Blog & News", u: `/blog/${p.slug}`, x: p.excerpt }))),
    safely(async () => (await getGallery()).events.map((e) => ({ k: "event", t: e.title, s: "Gallery" + (e.startDate ? ` · ${e.startDate.slice(0, 4)}` : ""), u: "/campus-life/gallery", x: short(e.description, 200) }))),
    safely(async () => (await getHome()).notices.map((n) => ({ k: "doc", t: n.title, s: "Notice" + (n.subtitle ? ` · ${n.subtitle}` : ""), u: n.url }))),
    safely(async () => {
      const coe = await getCoe();
      return [
        ...list(coe.circulars).map((c) => ({ k: "doc", t: c.title, s: "Circular · Controller of Examinations", u: c.url })),
        ...list(coe.updates).filter((u) => u.url).map((u) => ({ k: "doc", t: u.title, s: "Exam update · Controller of Examinations", u: u.url })),
      ];
    }),
    safely(async () => (await getAcademicCalendar()).docs.map((d) => ({ k: "doc", t: `Academic Calendar ${d.year || d.tab || ""}`.trim(), s: "Academic Calendar", u: d.url }))),
    safely(async () => {
      const r = await getRegulations();
      return r.sections.flatMap((sec) => sec.groups.flatMap((g) => g.documents.map((doc) => ({ k: "doc", t: [g.heading, doc.label].filter(Boolean).join(" – "), s: sec.title, u: doc.url }))));
    }),
    safely(async () => {
      const a = await getApprovals();
      return list(a.categories).flatMap((c) =>
        list(c.documents).filter((d) => d.document?.url).map((d) => ({ k: "doc", t: [c.title || c.label, d.tab].filter(Boolean).join(" – "), s: "Approval & Affiliation", u: d.document.url }))
      );
    }),
    safely(async () => categoryDocEntries((await getMandatoryDisclosure()).categories, "Mandatory Disclosure", "/mandatory-disclosure")),
    safely(async () => categoryDocEntries((await getMous()).categories, "List of MoUs", "/industry-interface/list-of-mous")),
    safely(async () => categoryDocEntries((await getAnnualAccounts()).categories, "Annual Accounts", "/about/annual-accounts")),
    safely(async () => {
      const d = await getAboutPage("committees");
      return list(d?.committees).flatMap((c) => [
        { k: "page", t: clean(c.name), s: "Committees", u: "/about/committees" },
        ...list(c.members).filter((m) => m.name).map((m) => ({ k: "people", t: clean(m.name), s: `${clean(c.name)}${m.position ? ` · ${clean(m.position)}` : ""}`, u: "/about/committees" })),
      ]);
    }),
  ]);

  // Menu pages without content yet are left out, like their (disabled) menu links.
  const empty = new Set(await emptyPages().catch(() => []));

  // Drop repeats (same title and link) and empty titles; links to this site become paths.
  const seen = new Set();
  const entries = [];
  for (const e of groups.flat()) {
    if (!e || !e.t || !e.u) continue;
    e.u = e.u.replace(/^https?:\/\/(www\.)?tjsec\.ac\.in(?=\/|$)/i, "") || "/";
    if (empty.has(e.u)) continue;
    const key = e.k + "|" + e.t.toLowerCase() + "|" + e.u;
    if (seen.has(key)) continue;
    seen.add(key);
    const entry = { k: e.k, t: e.t, s: e.s || "", u: e.u };
    if (e.x) entry.x = e.x;
    entries.push(entry);
  }
  return entries;
}
