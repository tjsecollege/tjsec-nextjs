import Link from "next/link";
import YearGroupedVisits from "../../departments/YearGroupedVisits";
import { getGallery } from "@/lib/wordpress";

// "2026-10-01" -> "01-10-2026" (the department pages' date style).
function formatDate(ymd) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd || "");
  return m ? `${m[3]}-${m[2]}-${m[1]}` : ymd || "";
}

// Content is managed in WordPress: admin.tjsec.ac.in → Campus Life → Gallery.
// Same layout as a department's Symposium section: year tabs, then each event
// with its photo slider and write-up, newest first.
export default async function Gallery() {
  const { intro, events } = await getGallery();
  const items = events
    .map((e, i) => ({ e, i }))
    .sort((a, b) => (b.e.startDate || "").localeCompare(a.e.startDate || "") || a.i - b.i)
    .map(({ e }) => ({
      title: e.title,
      date: e.endDate && e.endDate !== e.startDate ? `${formatDate(e.startDate)} to ${formatDate(e.endDate)}` : formatDate(e.startDate),
      desc: e.description,
      people: [],
      imgs: e.photos,
      videos: e.videos,
    }));

  return (
    <>
      <section className="tjs-subpage-banner" style={{ backgroundImage: "url(/assets/images/about_bg.jpg)" }}>
        <h1>Campus Life</h1>
        <nav className="tjs-subpage-crumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <span>Gallery</span>
        </nav>
      </section>

      <div className="tjs-dept-page">
        <section className="tjs-dept-section">
          <h2 className="tjs-subpage-title">
            <span className="tjs-subpage-title-bar"></span>
            Gallery
          </h2>
          {intro && <div className="tjs-dept-richtext" dangerouslySetInnerHTML={{ __html: intro }} />}
          {items.length ? <YearGroupedVisits items={items} title="Gallery" /> : <p className="tjs-dept-pending">Photos will be added soon.</p>}
        </section>
      </div>
    </>
  );
}
