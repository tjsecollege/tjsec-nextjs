"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

// "Exam Timetable" popup on the Controller of Examinations page: one centred
// heading per schedule, then its sections (e.g. "UG Programmes – Regulation 2021"),
// each listing programmes with a "View PDF" button (opens in a new tab).
// Closes with ×, Esc or a click outside the panel. The page behind does not
// scroll while it is open; the list inside scrolls (data-lenis-prevent).
// timetable: [{ heading, sections: [{ title, items: [{ label, url }] }] }] — see getCoe().
export default function ExamTimetableModal({ timetable, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    const prevOverflow = document.body.style.overflow;
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    document.body.classList.add("tjs-zoom-open"); // hides the floating Admissions / chatbot buttons
    window.tjsLenis?.stop();
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      document.body.classList.remove("tjs-zoom-open");
      window.tjsLenis?.start();
    };
  }, [onClose]);

  return createPortal(
    <div className="tjs-coe-modal-backdrop" onClick={onClose}>
      <div
        className="tjs-coe-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tjs-coe-tt-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tjs-coe-modal-head">
          <h3 id="tjs-coe-tt-title">Exam Timetable</h3>
          <button type="button" className="tjs-coe-modal-close" aria-label="Close" onClick={onClose} ref={closeRef}>
            <i className="ri-close-line"></i>
          </button>
        </div>
        <div className="tjs-coe-modal-body" data-lenis-prevent>
          {timetable.map((g, gi) => (
            <section className="tjs-coe-tt-group" key={g.heading + gi}>
              <h4 className="tjs-coe-tt-heading">{g.heading}</h4>
              {g.sections.map((s, si) => (
                <div className="tjs-coe-tt-section" key={s.title + si}>
                  {s.title && <h5 className="tjs-coe-tt-section-title">{s.title}</h5>}
                  {s.items.map((item, ii) => (
                    <a className="tjs-coe-tt-row" href={item.url} target="_blank" rel="noopener" key={item.label + ii}>
                      <span className="tjs-coe-tt-label">{item.label}</span>
                      <span className="tjs-coe-tt-view">
                        View PDF <i className="ri-file-pdf-2-line" aria-hidden="true"></i>
                      </span>
                    </a>
                  ))}
                </div>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}
