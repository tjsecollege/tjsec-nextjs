"use client";

import Link from "next/link";
import { useState } from "react";
import YearPdfTabs from "../../components/YearPdfTabs";
import AlbumGallery, { ZoomableGrid } from "../../components/AlbumGallery";
import PhotoStrip from "../../components/PhotoStrip";
import EventSlider from "../../departments/EventSlider";

// "2026-11-01" -> "01-11-2026"
function formatDate(ymd) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd || "");
  return m ? `${m[3]}-${m[2]}-${m[1]}` : ymd || "";
}

// Achievements → cards with photos, newest first (entries without a date last),
// in the shape the department EventSlider cards use.
function achievementSlides(cards) {
  return cards
    .map((c, i) => ({ c, i }))
    .sort((a, b) => {
      const da = a.c.startDate, db = b.c.startDate;
      if (da === db) return a.i - b.i;
      if (!da) return 1;
      if (!db) return -1;
      return db.localeCompare(da);
    })
    .map(({ c }) => ({
      title: c.title,
      date: c.endDate && c.endDate !== c.startDate ? `${formatDate(c.startDate)} to ${formatDate(c.endDate)}` : formatDate(c.startDate),
      category: "Sports Achievement",
      img: c.photos[0]?.url,
      imgs: c.photos.map((p) => p.url),
      desc: c.description,
    }));
}

const CATEGORIES = [
  { id: "overview", label: "Overview" },
  { id: "outdoor", label: "Outdoor Games" },
  { id: "indoor", label: "Indoor Games" },
  { id: "fitness", label: "Fitness and Wellness" },
  { id: "events", label: "Sports Events" },
  { id: "achievements", label: "Achievements" },
  { id: "reports", label: "Reports" },
  { id: "gallery", label: "Sports Gallery" },
  { id: "committee", label: "Sports Committee" },
];

function Pending({ text = "Content coming soon." }) {
  return <p className="tjs-dept-pending">{text}</p>;
}

function Html({ html }) {
  return <div className="tjs-dept-richtext" dangerouslySetInnerHTML={{ __html: html }} />;
}

// youtube.com/watch?v=ID, youtu.be/ID, /shorts/ID, /embed/ID → embed URL
function youtubeEmbed(url) {
  const m = /(?:youtu\.be\/|v=|\/shorts\/|\/embed\/)([\w-]{11})/.exec(url || "");
  return m ? `https://www.youtube.com/embed/${m[1]}` : null;
}

function TextWithPhotos({ section }) {
  if (!section.html && !section.photos.length) return <Pending />;
  return (
    <>
      {section.html && <Html html={section.html} />}
      {section.photos.length > 0 && <ZoomableGrid photos={section.photos} fallbackAlt="Sports facility" />}
    </>
  );
}

// Sports Events: a row of category buttons (Annual Sports Day, Intra
// Tournaments…) above the selected category's year tabs.
function EventCategories({ categories }) {
  const [active, setActive] = useState(0);
  const category = categories[active];
  if (!category) return <Pending />;
  return (
    <>
      {categories.length > 1 && (
        <div className="tjs-sports-cats">
          {categories.map((c, i) => (
            <button
              key={c.name + i}
              type="button"
              className={"tjs-sports-cat" + (active === i ? " active" : "")}
              onClick={() => setActive(i)}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}
      {category.description && (
        <div
          className="tjs-dept-richtext tjs-sports-cat-desc"
          dangerouslySetInnerHTML={{ __html: category.description }}
        />
      )}
      {category.docs.length ? (
        <YearPdfTabs key={active} docs={category.docs} title={category.name} />
      ) : (
        !category.description && <Pending text="Documents will be added soon." />
      )}
    </>
  );
}

export default function SportsView({ sports, initialSection = "overview" }) {
  const [activeCat, setActiveCat] = useState(initialSection);
  const title = CATEGORIES.find((c) => c.id === activeCat).label;

  return (
    <>
      <section className="tjs-subpage-banner" style={{ backgroundImage: "url(/assets/images/about_bg.jpg)" }}>
        <h1>Campus Life</h1>
        <nav className="tjs-subpage-crumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <span>Sports and Fitness</span>
        </nav>
      </section>

      <PhotoStrip photos={sports.topPhotos} fallbackAlt="Sports and Fitness at T.J.S Engineering College" />

      <div className="tjs-dept-page">
        <section className="tjs-dept-section">
          <h2 className="tjs-subpage-title">
            <span className="tjs-subpage-title-bar"></span>
            Sports and Fitness
          </h2>

          <div className="tjs-approvals-layout">
            <aside className="tjs-approvals-sidebar">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={"tjs-approvals-cat" + (activeCat === cat.id ? " active" : "")}
                  onClick={() => setActiveCat(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </aside>

            <div className="tjs-approvals-panel">
              <h3>{activeCat === "outdoor" ? "Outdoor Sports Facilities" : activeCat === "indoor" ? "Indoor Sports Facilities" : title}</h3>

              {activeCat === "overview" && (sports.overview ? <Html html={sports.overview} /> : <Pending />)}
              {activeCat === "outdoor" && <TextWithPhotos section={sports.outdoor} />}
              {activeCat === "indoor" && <TextWithPhotos section={sports.indoor} />}
              {activeCat === "fitness" && <TextWithPhotos section={sports.fitness} />}

              {activeCat === "events" && <EventCategories categories={sports.eventCategories} />}

              {activeCat === "achievements" && (
                <>
                  {sports.achievementsIntro && <Html html={sports.achievementsIntro} />}
                  {sports.achievementCards.length > 0 && (
                    <div className="tjs-sports-achievement-cards">
                      <EventSlider items={achievementSlides(sports.achievementCards)} perView={2} />
                    </div>
                  )}
                  {sports.achievements.length ? (
                    <YearPdfTabs docs={sports.achievements} title="Achievements" />
                  ) : (
                    !sports.achievementCards.length && <Pending text="Achievements will be added soon." />
                  )}
                </>
              )}

              {activeCat === "reports" && (
                <>
                  {sports.reportsIntro && <Html html={sports.reportsIntro} />}
                  {sports.reports.length ? (
                    <YearPdfTabs docs={sports.reports} title="Sports Report" />
                  ) : (
                    <Pending text="Reports will be added soon." />
                  )}
                </>
              )}

              {activeCat === "gallery" && (
                <>
                  {sports.albums.length > 0 && <AlbumGallery albums={sports.albums} />}
                  {sports.videos.length > 0 && (
                    <>
                      <h4 className="tjs-sports-videos-title">Videos</h4>
                      <div className="tjs-sports-videos">
                        {sports.videos.map((v, i) => {
                          const embed = youtubeEmbed(v.youtube);
                          return (
                            <figure className="tjs-sports-video" key={v.title + i}>
                              {embed ? (
                                <iframe
                                  src={embed}
                                  title={v.title}
                                  loading="lazy"
                                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                                  allowFullScreen
                                />
                              ) : v.file ? (
                                <video src={v.file} controls preload="metadata" />
                              ) : (
                                <a href={v.youtube} target="_blank" rel="noopener">
                                  Watch video
                                </a>
                              )}
                              <figcaption>{v.title}</figcaption>
                            </figure>
                          );
                        })}
                      </div>
                    </>
                  )}
                  {!sports.albums.length && !sports.videos.length && <Pending />}
                </>
              )}

              {activeCat === "committee" && (
                <>
                  {sports.committeeIntro && <p>{sports.committeeIntro}</p>}
                  {sports.committee.length > 0 && (
                    <div className="tjs-dept-people-grid-full">
                      {sports.committee.map((m, i) => (
                        <div className="tjs-dept-people-card" key={m.name + i}>
                          <div className="tjs-dept-people-photo">
                            {m.photo ? <img loading="lazy" src={m.photo} alt={m.name} /> : <span>Photo</span>}
                          </div>
                          <h4>{m.name}</h4>
                          {m.role && <p className="tjs-dept-people-role">{m.role}</p>}
                          {m.designation && <p className="tjs-dept-people-spec">{m.designation}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                  {sports.committeeGroups.length > 0 && (
                    <div className="tjs-sports-committee">
                      {sports.committeeGroups.map((g, i) => (
                        <div className="tjs-sports-committee-group" key={g.heading + i}>
                          <h4>
                            {g.heading}
                            <span>
                              {g.members.length} {g.members.length === 1 ? "Member" : "Members"}
                            </span>
                          </h4>
                          <div className="tjs-dept-table-wrap">
                            <table className="tjs-dept-table">
                              <thead>
                                <tr>
                                  <th>S.No.</th>
                                  <th>Name</th>
                                  <th>Branch</th>
                                </tr>
                              </thead>
                              <tbody>
                                {g.members.map((m, j) => (
                                  <tr key={m.name + j}>
                                    <td>{j + 1}</td>
                                    <td>{m.name}</td>
                                    <td>{m.branch}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {!sports.committee.length && !sports.committeeGroups.length && <Pending />}
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
