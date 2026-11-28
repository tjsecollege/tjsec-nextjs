import {
  getAcademicCalendar,
  getAnnualAccounts,
  getFacility,
  getIndustryAbout,
  getIndustryConclave,
  getProfessorsOfPractice,
} from "./wordpress";

// Pages whose content comes from WordPress and may still be empty, with how to tell
// they have something to show (the same test the page uses before "coming soon").
// Their menu links (header, footer, top bar) stay in place but have no link until
// content is added in the admin; then they work again by themselves.
const hasInfo = (p) => Boolean(p.intro || p.photos.length || p.highlights.length || p.more);

const PAGES = [
  ["/about/annual-accounts", async () => (await getAnnualAccounts()).categories.some((c) => c.docs.length)],
  ["/academics/academic-calendar", async () => {
    const d = await getAcademicCalendar();
    return Boolean(d.intro || d.docs.length);
  }],
  ["/campus-life/canteen", async () => hasInfo(await getFacility("canteen"))],
  ["/industry-interface/about", async () => hasInfo(await getIndustryAbout())],
  ["/industry-interface/professor-of-practice", async () => {
    const d = await getProfessorsOfPractice();
    return Boolean(d.intro || d.professors.length);
  }],
  ["/industry-interface/industry-academy-conclave", async () => {
    const d = await getIndustryConclave();
    return Boolean(d.intro || d.conclaves.length);
  }],
];

// The paths above with no content yet. If WordPress can't be reached the link is
// left working (the page itself then shows its usual fallback).
export async function emptyPages() {
  const results = await Promise.all(
    PAGES.map(async ([path, hasContent]) => {
      try {
        return (await hasContent()) ? null : path;
      } catch {
        return null;
      }
    })
  );
  return results.filter(Boolean);
}

// Drops the href of every <a> pointing at one of `paths`, keeping its text and classes.
export function disableLinks(html, paths) {
  return paths.reduce(
    (out, path) => out.replace(new RegExp(`<a([^>]*?)\\shref="${path.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}"([^>]*)>`, "g"), '<a$1$2 role="link" aria-disabled="true">'),
    html
  );
}
