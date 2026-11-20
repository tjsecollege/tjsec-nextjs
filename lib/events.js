// Shared by the server (home page cards/ticker) and the browser (Events page).

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parts(ymd) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd || "");
  return m ? { y: m[1], m: MONTHS[Number(m[2]) - 1], d: String(Number(m[3])) } : null;
}

// "2026-12-12" -> "12 Dec 2026" ("" when it is not a date). Also used for blog posts.
export function formatDate(ymd) {
  const s = parts(ymd);
  return s ? `${s.d} ${s.m} ${s.y}` : "";
}

// "2026-12-12" -> "12 Dec 2026"; with an end date: "12 – 14 Dec 2026",
// "28 Nov – 2 Dec 2026" or "30 Dec 2026 – 2 Jan 2027". "" when there is no date.
export function formatEventDate(start, end) {
  const s = parts(start);
  const e = parts(end);
  if (!s) return e ? `${e.d} ${e.m} ${e.y}` : "";
  if (!e || end <= start) return `${s.d} ${s.m} ${s.y}`;
  if (s.y !== e.y) return `${s.d} ${s.m} ${s.y} – ${e.d} ${e.m} ${e.y}`;
  if (s.m !== e.m) return `${s.d} ${s.m} – ${e.d} ${e.m} ${e.y}`;
  return `${s.d} – ${e.d} ${e.m} ${e.y}`;
}

export const DEFAULT_VENUE = "T.J.S Engineering College";
