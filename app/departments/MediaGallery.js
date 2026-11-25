"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";

// Photos and videos of one entry (Campus Life → Gallery): a main frame with
// ‹ › arrows, a strip of thumbnails (videos marked with ▶), and a full-screen
// popup that steps through photos and videos alike — videos play there, large.
// images: [{ src, alt }], videos: ["https://…mp4"]
export default function MediaGallery({ images = [], videos = [], title = "" }) {
  const media = [
    ...images.map((img) => ({ type: "image", src: img.src, alt: img.alt || title })),
    ...videos.map((src, i) => ({ type: "video", src, alt: `${title} – video ${i + 1}` })),
  ];
  const [active, setActive] = useState(0);
  const [popup, setPopup] = useState(null); // index shown in the popup, or null
  const count = media.length;
  const close = useCallback(() => setPopup(null), []);

  // Keyboard, page-scroll lock and hidden floating widgets while the popup is open
  // (same as the site's other zoom popups).
  useEffect(() => {
    if (popup === null) return;
    function onKey(e) {
      if (e.key === "Escape") setPopup(null);
      if (e.key === "ArrowLeft") setPopup((i) => (i - 1 + count) % count);
      if (e.key === "ArrowRight") setPopup((i) => (i + 1) % count);
    }
    function stopBubble(e) {
      e.stopPropagation();
    }
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("tjs-zoom-open");
    window.tjsLenis?.stop();
    document.addEventListener("wheel", stopBubble, { capture: true, passive: true });
    document.addEventListener("touchmove", stopBubble, { capture: true, passive: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      document.body.classList.remove("tjs-zoom-open");
      document.removeEventListener("wheel", stopBubble, { capture: true });
      document.removeEventListener("touchmove", stopBubble, { capture: true });
      window.tjsLenis?.start();
    };
  }, [popup, count]);

  if (!count) return null;
  const current = media[active];
  const shown = popup !== null ? media[popup] : null;
  const step = (set, dir) => set((i) => (i + dir + count) % count);

  return (
    <div className="tjs-dept-photo-slider tjs-media-gallery">
      <div className="tjs-dept-photo-slider-frame">
        {current.type === "image" ? (
          <img loading="lazy" src={current.src} alt={current.alt} className="tjs-modal-img-zoomable" onClick={() => setPopup(active)} />
        ) : (
          <button type="button" className="tjs-media-video-poster" aria-label={`Play ${current.alt}`} onClick={() => setPopup(active)}>
            <video src={`${current.src}#t=0.5`} preload="metadata" muted playsInline tabIndex={-1} />
            <span className="tjs-media-play">
              <i className="ri-play-fill"></i>
            </span>
          </button>
        )}
        <button type="button" className="tjs-modal-zoom-btn" aria-label="Open full screen" onClick={() => setPopup(active)}>
          <i className="ri-fullscreen-line"></i>
        </button>
        {count > 1 && (
          <>
            <button type="button" className="tjs-dept-photo-slider-nav tjs-dept-photo-slider-prev" aria-label="Previous" onClick={() => step(setActive, -1)}>
              <i className="ri-arrow-left-s-line"></i>
            </button>
            <button type="button" className="tjs-dept-photo-slider-nav tjs-dept-photo-slider-next" aria-label="Next" onClick={() => step(setActive, 1)}>
              <i className="ri-arrow-right-s-line"></i>
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="tjs-media-thumbs">
          {media.map((m, i) => (
            <button
              type="button"
              key={m.src}
              className={"tjs-media-thumb" + (i === active ? " active" : "")}
              aria-label={m.type === "video" ? `Show ${m.alt}` : `Show photo ${i + 1}`}
              onClick={() => setActive(i)}
            >
              {m.type === "image" ? (
                <img loading="lazy" src={m.src} alt="" />
              ) : (
                <>
                  <video src={`${m.src}#t=0.5`} preload="metadata" muted playsInline tabIndex={-1} />
                  <span className="tjs-media-play is-small">
                    <i className="ri-play-fill"></i>
                  </span>
                </>
              )}
            </button>
          ))}
        </div>
      )}

      {shown &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="tjs-modal-zoom-overlay" onClick={close}>
            <button
              type="button"
              className="tjs-modal-close"
              aria-label="Close"
              onClick={(e) => {
                e.stopPropagation();
                close();
              }}
            >
              <i className="ri-close-line"></i>
            </button>
            {count > 1 && (
              <>
                <button
                  type="button"
                  className="tjs-modal-img-nav tjs-modal-img-prev"
                  aria-label="Previous"
                  onClick={(e) => {
                    e.stopPropagation();
                    step(setPopup, -1);
                  }}
                >
                  <i className="ri-arrow-left-s-line"></i>
                </button>
                <button
                  type="button"
                  className="tjs-modal-img-nav tjs-modal-img-next"
                  aria-label="Next"
                  onClick={(e) => {
                    e.stopPropagation();
                    step(setPopup, 1);
                  }}
                >
                  <i className="ri-arrow-right-s-line"></i>
                </button>
                <span className="tjs-media-counter">
                  {popup + 1} / {count}
                </span>
              </>
            )}
            {shown.type === "image" ? (
              <img src={shown.src} alt={shown.alt} className="tjs-modal-zoom-img" onClick={(e) => e.stopPropagation()} />
            ) : (
              // key: a new element per video, so switching stops the previous one
              <video key={shown.src} src={shown.src} className="tjs-media-zoom-video" controls autoPlay playsInline onClick={(e) => e.stopPropagation()} />
            )}
          </div>,
          document.body
        )}
    </div>
  );
}
