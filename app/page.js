import fs from "fs";
import path from "path";
import Script from "next/script";
import { Fragment } from "react";
import HomeTestimonials from "./components/HomeTestimonials";
import VideoTestimonials from "./components/VideoTestimonials";
import { getAlumni, getEvents, getHome, getPlacements, getPosts } from "@/lib/wordpress";
import { DEFAULT_VENUE, formatDate, formatEventDate } from "@/lib/events";
import { fillSlots } from "@/lib/htmlSlots";

// Home page's own section markup (banner, about, courses, etc.) — kept
// verbatim as one HTML fragment for the same reason as the rest of the
// template (see app/layout.js). Header/footer/widgets/vendor scripts are
// shared chrome and live in the root layout, not here.
function readContent(file) {
  return fs.readFileSync(path.join(process.cwd(), "content", file), "utf8");
}

// Where home-main.html's "Eminent Recruiters" grid gets its logos.
const RECRUITERS_SLOT = /<!-- tjs:major-recruiters[^>]*-->/;

function escapeHtml(text) {
  return String(text).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Logo file titles like "10_tcs" -> "Tcs".
function logoName(title) {
  return (title || "")
    .replace(/^\d+[_-]*/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

// Two rows of logos on a desktop (7 per row); more than that gets a Show More toggle.
const RECRUITERS_COLLAPSED = 14;

// The same logos as Placements → Our Recruiters → Major Recruiters, so
// editing them in WordPress updates both pages. The grid shows two rows until
// Show More is clicked: a hidden checkbox + label toggle, since this markup
// is plain HTML (CSS in tjs-custom-styles.css).
async function recruitersGrid() {
  const { recruiterGroups } = await getPlacements();
  const major = recruiterGroups.find((g) => /major/i.test(g.tab)) || recruiterGroups[0];
  const logos = major?.logos || [];
  const cards = logos
    .map((logo) => {
      const name = logoName(logo.name);
      const alt = name ? `${name} recruiter logo` : "Recruiter logo";
      return `<div class="rs-recruiters-card"><img src="${escapeHtml(logo.url)}" alt="${escapeHtml(alt)}" loading="lazy"></div>`;
    })
    .join("\n");
  if (logos.length <= RECRUITERS_COLLAPSED) return `<div class="rs-recruiters-grid">${cards}</div>`;
  return `<input type="checkbox" id="rs-recruiters-more" class="rs-recruiters-toggle">
<div class="rs-recruiters-grid is-collapsible">${cards}</div>
<label for="rs-recruiters-more" class="rs-recruiters-more"><span class="is-more">Show More</span><span class="is-less">Show Less</span><i class="ri-arrow-down-s-line"></i></label>`;
}

// "Upcoming Campus Events" cards and the scrolling "Upcoming Events" bar, from
// WordPress → Events (the same events as the /events page).
const EVENTS_SECTION = /<!-- event area start -->[\s\S]*?<!-- event area end -->/;
const EVENT_CARDS_SLOT = /<!-- tjs:event-cards[^>]*-->/;
const TICKER_SECTION = /<!-- upcoming events ticker start -->[\s\S]*?<!-- upcoming events ticker end -->/;
const TICKER_SLOT = /<!-- tjs:event-ticker[^>]*-->/;
const HOME_EVENT_CARDS = 4;
const EVENT_FALLBACK_IMAGE = "/assets/images/campus/campus-road-01.jpg";

function eventCardHtml(event, i, upcoming) {
  const href = `/events#${event.id}`;
  const date = formatEventDate(event.startDate, event.endDate) || "Date to be announced";
  const time = event.time || (upcoming ? "Time to be announced" : "");
  return `<div class="rs-event-item wow fadeIn" data-wow-delay=".${3 + i}s" data-wow-duration="1s">
  <div class="rs-event-shape"><img loading="lazy" src="/assets/images/shape/three-line-shape.webp" alt=""></div>
  <div class="rs-event-thumb"><a href="${href}"><img loading="lazy" src="${escapeHtml(event.image || EVENT_FALLBACK_IMAGE)}" alt="${escapeHtml(event.title)}"></a></div>
  <div class="rs-event-content">
    <div class="rs-event-meta">
      <span class="rs-event-meta-item"><i class="ri-calendar-line"></i>${escapeHtml(date)}</span>
      ${time ? `<span class="rs-event-meta-item"><i class="ri-time-line"></i>${escapeHtml(time)}</span>` : ""}
    </div>
    <h5 class="rs-event-title"><a href="${href}">${escapeHtml(event.title)}</a></h5>
    <span class="rs-event-meta-item"><i class="ri-map-2-line"></i>${escapeHtml(event.venue || DEFAULT_VENUE)}</span>
  </div>
</div>`;
}

// Each upcoming event in the bar: its title (opens it on the Events page) and its
// date. Two copies of the list keep the scroll seamless; longer lists scroll for
// longer so the speed stays about the same.
function tickerHtml(events) {
  const items = (hidden) =>
    events
      .map((e) => {
        const tab = hidden ? ' tabindex="-1"' : "";
        const page = `/events#${e.id}`;
        const date = formatEventDate(e.startDate, e.endDate) || "Date will be announced";
        return `<li><a class="rs-ticker-title" href="${page}"${tab}>${escapeHtml(e.title)}</a><span class="rs-ticker-date"><i class="ri-calendar-line"></i>${escapeHtml(date)}</span></li>`;
      })
      .join("");
  const style = `animation-duration:${Math.max(22, events.length * 18)}s`;
  return `<ul class="rs-events-ticker-list" style="${style}">${items(false)}</ul>
<ul class="rs-events-ticker-list" aria-hidden="true" style="${style}">${items(true)}</ul>`;
}

// Cards: the next 4 upcoming events — or, when nothing is upcoming, the 4 most
// recent past events under "Recent Campus Events". Bar: upcoming events ticked
// "Show in the home page Upcoming Events bar". Either is left out when empty.
async function withEvents(html) {
  const { upcoming, past } = await getEvents();
  const ticker = upcoming.filter((e) => e.inTicker);
  html = ticker.length ? html.replace(TICKER_SLOT, () => tickerHtml(ticker)) : html.replace(TICKER_SECTION, "");

  const cards = (upcoming.length ? upcoming : past).slice(0, HOME_EVENT_CARDS);
  if (!cards.length) return html.replace(EVENTS_SECTION, "");
  let section = html.match(EVENTS_SECTION)?.[0];
  if (!section) return html;
  section = section.replace(EVENT_CARDS_SLOT, () => cards.map((e, i) => eventCardHtml(e, i, upcoming.length > 0)).join("\n"));
  if (!upcoming.length) {
    section = section.replace("Upcoming Campus Events", "Recent Campus Events").replace(/(<\/svg>\s*)Upcoming Events/, "$1Campus Events");
  }
  return html.replace(EVENTS_SECTION, () => section);
}

// The "Notice" box: WordPress → Home Page → Notices. The template's first notice
// (between the tjs:notices markers in home-main.html) is reused as the markup
// for each one; with no notices in WordPress the template's own items stay.
const NOTICES = /<!-- tjs:notices start[^>]*-->([\s\S]*?)<!-- tjs:notices end -->/;

function noticeHtml(template, notice) {
  let html = template.replace(/(<h6 class="rs-notice-title[^"]*">)[^<]*(<\/h6>)/, (m, a, b) => a + escapeHtml(notice.title) + b);
  html = notice.subtitle
    ? html.replace(/(<\/svg>)\s*[^<]*(<\/span>)/, (m, a, b) => `${a} ${escapeHtml(notice.subtitle)} ${b}`)
    : html.replace(/<span class="rs-notice-date">[\s\S]*?<\/svg>[^<]*<\/span>/, "");
  if (!notice.url) return html.replace(/<div class="rs-notice-link">[\s\S]*?<\/a>\s*<\/div>/, "");
  const label = escapeHtml(`${notice.isFile ? "Open" : "Go to"} ${notice.title}`);
  // The title opens the same PDF / link as the icon.
  const target = notice.isFile ? ' target="_blank" rel="noopener"' : "";
  html = html.replace(/(<h6 class="rs-notice-title[^"]*">)([^<]*)(<\/h6>)/, (m, a, title, b) => `${a}<a href="${escapeHtml(notice.url)}"${target}>${title}</a>${b}`);
  return html.replace(/<a href="[^"]*" download>([\s\S]*?)<\/a>/, (m, svg) =>
    notice.isFile
      ? `<a href="${escapeHtml(notice.url)}" target="_blank" rel="noopener" aria-label="${label}" title="${label}">${svg}</a>`
      : `<a href="${escapeHtml(notice.url)}" aria-label="${label}" title="${label}"><i class="ri-arrow-right-up-line"></i></a>`
  );
}

// WordPress → Home Page: the Notice box, plus the About, Inside T.J.S, Campus Life,
// photo strip and Placements banner text/photos/cards (data-tjs markers, lib/htmlSlots.js).
async function withHomeContent(html) {
  const { notices, slots } = await getHome();
  const match = html.match(NOTICES);
  if (match && notices.length) {
    const template = match[1].match(/<div class="rs-notice-item">[\s\S]*?(?=<div class="rs-notice-item">|$)/)[0].trimEnd();
    html = html.replace(NOTICES, () => notices.map((n) => noticeHtml(template, n)).join("\n"));
  }
  return fillSlots(html, slots);
}

// "Read Our Latest News": the 4 newest posts from WordPress → Posts (the /blog page).
// The section is left out while there are no posts.
const BLOG_SECTION = /<!-- blog area start -->[\s\S]*?<!-- blog area end -->/;
const BLOG_CARDS_SLOT = /<!-- tjs:blog-cards[^>]*-->/;
const HOME_POSTS = 4;

function postCardHtml(post, i) {
  const href = escapeHtml(`/blog/${post.slug}`); // WordPress slugs are already URL-safe
  const category = post.categories.map((c) => c.name).join(", ");
  return `<div class="rs-blog-item wow fadeIn" data-wow-delay=".${3 + i}s" data-wow-duration="1s">
  <div class="rs-blog-shape"><img loading="lazy" src="/assets/images/shape/three-line-shape.webp" alt=""></div>
  <div class="rs-blog-thumb"><a href="${href}" tabindex="-1" aria-hidden="true"><img loading="lazy" src="${escapeHtml(post.image?.url || EVENT_FALLBACK_IMAGE)}" alt="${escapeHtml(post.image?.alt || post.title)}"></a></div>
  <div class="rs-blog-content">
    <div class="rs-blog-meta">
      ${category ? `<span class="rs-blog-meta-item"><i class="ri-price-tag-3-line"></i>${escapeHtml(category)}</span>` : ""}
      <span class="rs-blog-meta-item"><i class="ri-calendar-line"></i>${escapeHtml(formatDate(post.date))}</span>
    </div>
    <h5 class="rs-blog-title"><a href="${href}">${escapeHtml(post.title)}</a></h5>
  </div>
</div>`;
}

async function withPosts(html) {
  const posts = (await getPosts()).slice(0, HOME_POSTS);
  if (!posts.length) return html.replace(BLOG_SECTION, "");
  return html.replace(BLOG_CARDS_SLOT, () => posts.map(postCardHtml).join("\n"));
}

// The template's testimonial section in home-main.html. When the Alumni page has
// testimonials it is replaced by <HomeTestimonials>; otherwise the static one stays.
const TESTIMONIALS_SECTION = /<!-- testimonial area start -->[\s\S]*?<!-- testimonial area end -->/;

async function alumniTestimonials() {
  const alumni = await getAlumni();
  return (Array.isArray(alumni.testimonials) ? alumni.testimonials : [])
    .filter((t) => t.name && t.message)
    .map((t) => ({ name: t.name, details: t.details || "", message: t.message, photo: t.photo?.url ? { url: t.photo.url, alt: t.photo.alt } : null }));
}

export default async function Home() {
  const mainHtml = await withHomeContent(await withPosts(await withEvents(readContent("home-main.html").replace(RECRUITERS_SLOT, await recruitersGrid()))));
  const youtubeJs = readContent("youtube-caption.js");
  const testimonials = await alumniTestimonials();
  const { videoTestimonials } = await getHome();

  // React parts go where home-main.html has a <!-- tjs:component:<name> --> marker; the
  // alumni testimonials replace the template's static testimonial section when there are any.
  const html = testimonials.length ? mainHtml.replace(TESTIMONIALS_SECTION, "<!-- tjs:component:testimonials -->") : mainHtml;
  const components = {
    testimonials: <HomeTestimonials items={testimonials} />,
    "video-testimonials": <VideoTestimonials {...videoTestimonials} />,
  };
  const pieces = html.split(/<!-- tjs:component:([\w-]+)[^>]*-->/);

  return (
    <>
      {pieces.map((piece, i) =>
        i % 2 ? <Fragment key={i}>{components[piece] || null}</Fragment> : <div key={i} dangerouslySetInnerHTML={{ __html: piece }} />
      )}

      <Script
        id="rs-yt-caption-fix"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{ __html: youtubeJs }}
      />
      {/* Application Form: city lists, checks and sending (see app/api/apply/route.js) */}
      <Script src="/assets/js/application-form.js?=2" strategy="afterInteractive" />
    </>
  );
}
