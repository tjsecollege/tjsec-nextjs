"use client";

import { Fragment, useState } from "react";
import YearTabs from "../../components/YearTabs";
import MediaGallery from "../../departments/MediaGallery";
import ZoomableImage from "../../departments/ZoomableImage";

// "2026-08-28" -> academic year "2026-27" (June–May, like the documents' years).
function academicYear(ymd) {
  const m = /^(\d{4})-(\d{2})/.exec(ymd || "");
  if (!m) return "";
  const y = Number(m[1]);
  const start = Number(m[2]) >= 6 ? y : y - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
}

// "2026-08-28" -> "28-08-2026" (the department pages' date style).
function formatDate(ymd) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd || "");
  return m ? `${m[3]}-${m[2]}-${m[1]}` : "";
}

const OFFICE_EXT = /\.(docx?|pptx?|xlsx?)$/i;
const viewUrl = (url) => (OFFICE_EXT.test(url) ? `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(url)}` : url);

// One club's activities: academic-year tabs (newest first; undated ones under
// "Other"), then each activity with its photos/videos beside its write-up.
// activities: [{ title, date, description, photos: [{ src, alt }], videos: [url], document }]
export default function ClubActivities({ activities }) {
  const items = activities
    .map((a, i) => ({ a, i }))
    .sort((x, y) => (y.a.date || "").localeCompare(x.a.date || "") || x.i - y.i)
    .map(({ a }) => ({ ...a, year: academicYear(a.date) || "Other" }));
  const years = [...new Set(items.map((a) => a.year))].sort((a, b) => (a === "Other" ? 1 : b === "Other" ? -1 : b.localeCompare(a)));
  const [active, setActive] = useState(0);
  const shown = items.filter((a) => a.year === years[active]);

  return (
    <div className="tjs-club-activities">
      {years.length > 1 && <YearTabs tabs={years} active={active} onSelect={setActive} />}
      {shown.map((a, i) => (
        <Fragment key={a.title + a.date + i}>
          <div className="tjs-dept-media-row">
            {(a.photos.length > 0 || a.videos.length > 0) && (
              <div className="tjs-dept-media-row-img">
                {a.photos.length === 1 && !a.videos.length ? (
                  <ZoomableImage src={a.photos[0].src} alt={a.photos[0].alt} />
                ) : (
                  <MediaGallery images={a.photos} videos={a.videos} title={a.title} />
                )}
              </div>
            )}
            <div className="tjs-dept-media-row-text">
              {a.date && <span className="tjs-dept-event-date">{formatDate(a.date)}</span>}
              <h4 className="tjs-ivy-title">{a.title}</h4>
              {a.description
                .split(/\n\s*\n/)
                .map((p) => p.trim())
                .filter(Boolean)
                .map((p, j) => (
                  <p key={j}>
                    {p.split("\n").map((line, k, arr) => (
                      <Fragment key={k}>
                        {line}
                        {k < arr.length - 1 && <br />}
                      </Fragment>
                    ))}
                  </p>
                ))}
              {a.document && (
                <div className="tjs-club-activity-doc">
                  <a href={viewUrl(a.document)} target="_blank" rel="noopener">
                    <i className="ri-file-text-line"></i> View document
                  </a>
                  <a href={a.document} download>
                    <i className="ri-download-2-line"></i> Download
                  </a>
                </div>
              )}
            </div>
          </div>
          {i < shown.length - 1 && <hr className="tjs-ivy-divider" />}
        </Fragment>
      ))}
    </div>
  );
}
