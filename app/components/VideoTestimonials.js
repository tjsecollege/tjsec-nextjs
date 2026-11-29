"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const AUTO_SCROLL_MS = 3500;

// A card's picture: the thumbnail photo, or — without one — the video's first frame,
// fetched only once the card scrolls into view (just the start of the file, not the video).
function CardPicture({ item }) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (item.poster || near) return;
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return setNear(true);
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setNear(true), { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, [item.poster, near]);
  if (item.poster) return <img src={item.poster} alt={item.name} loading="lazy" />;
  return <div ref={ref} className="tjs-vt-frame">{near && <video src={`${item.video}#t=0.5`} preload="metadata" muted playsInline tabIndex={-1} />}</div>;
}

// Popup player: the video loads and plays only here.
function VideoPopup({ item, onClose }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    function stopBubble(e) {
      e.stopPropagation();
    }
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("tjs-zoom-open"); // hides the floating buttons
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
  }, [onClose]);

  return createPortal(
    <div className="tjs-modal-zoom-overlay tjs-vt-popup" onClick={onClose} role="dialog" aria-modal="true" aria-label={`Video: ${item.name}`}>
      <button type="button" className="tjs-modal-close" aria-label="Close video" onClick={onClose}>
        <i className="ri-close-line"></i>
      </button>
      <div className="tjs-vt-popup-inner" onClick={(e) => e.stopPropagation()}>
        <video src={item.video} poster={item.poster || undefined} controls autoPlay playsInline preload="auto" />
        <div className="tjs-vt-popup-caption">
          <strong>{item.name}</strong>
          {item.details && <span>{item.details}</span>}
        </div>
      </div>
    </div>,
    document.body
  );
}

// Home page "Student Video Testimonials": cards that slide on their own (pausing on
// hover/touch), ‹ › arrows, and a popup player. Data: WordPress → Home Page → Video Testimonials.
export default function VideoTestimonials({ subtitle, title, items }) {
  const trackRef = useRef(null);
  const [playing, setPlaying] = useState(null);
  const close = useCallback(() => setPlaying(null), []);

  const step = useCallback((dir) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.firstElementChild;
    const gap = parseFloat(getComputedStyle(el).columnGap || "0");
    const w = card ? card.getBoundingClientRect().width + gap : 300;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    if (dir > 0 && atEnd) el.scrollTo({ left: 0, behavior: "smooth" });
    else el.scrollBy({ left: dir * w, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || items.length < 2 || playing) return;
    let paused = false;
    const pause = () => (paused = true);
    const resume = () => (paused = false);
    const id = setInterval(() => !paused && el.scrollWidth > el.clientWidth + 4 && step(1), AUTO_SCROLL_MS);
    el.addEventListener("mouseenter", pause);
    el.addEventListener("mouseleave", resume);
    el.addEventListener("touchstart", pause, { passive: true });
    el.addEventListener("touchend", resume);
    return () => {
      clearInterval(id);
      el.removeEventListener("mouseenter", pause);
      el.removeEventListener("mouseleave", resume);
      el.removeEventListener("touchstart", pause);
      el.removeEventListener("touchend", resume);
    };
  }, [items.length, playing, step]);

  if (!items.length) return null;

  return (
    <section className="tjs-vt" aria-label="Student video testimonials">
      <div className="container">
        <div className="tjs-vt-head">
          <div>
            <span className="tjs-vt-subtitle">
              <i className="ri-graduation-cap-fill" aria-hidden="true"></i>
              {subtitle || "Student Testimonials"}
            </span>
            <h2 className="tjs-vt-title">{title || "Hear It From Our Students"}</h2>
          </div>
          {items.length > 1 && (
            <div className="tjs-vt-arrows">
              <button type="button" aria-label="Previous videos" onClick={() => step(-1)}>
                <i className="ri-arrow-left-s-line"></i>
              </button>
              <button type="button" aria-label="Next videos" onClick={() => step(1)}>
                <i className="ri-arrow-right-s-line"></i>
              </button>
            </div>
          )}
        </div>

        <div className="tjs-vt-track" ref={trackRef}>
          {items.map((item, i) => (
            <button type="button" className="tjs-vt-card" key={item.video + i} onClick={() => setPlaying(item)} aria-label={`Play video: ${item.name}`}>
              <CardPicture item={item} />
              <span className="tjs-vt-play" aria-hidden="true">
                <i className="ri-play-fill"></i>
              </span>
              <span className="tjs-vt-info">
                <strong>{item.name}</strong>
                {item.details && <span>{item.details}</span>}
              </span>
            </button>
          ))}
        </div>
      </div>
      {playing && <VideoPopup item={playing} onClose={close} />}
    </section>
  );
}
