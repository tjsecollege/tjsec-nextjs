"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const AUTO_SCROLL_INTERVAL = 3000;

function SimpleCard({ img, date, title, desc, onClick }) {
  return (
    <div className="tjs-slider-card" onClick={onClick} role="button" tabIndex={0}>
      {img ? <img loading="lazy" src={img} alt={title} className="tjs-slider-card-img" /> : <div className="tjs-slider-card-img-spacer" aria-hidden="true" />}
      <div className="tjs-slider-card-body">
        {date && (
          <div className="tjs-slider-card-meta">
            <span>
              <i className="ri-calendar-2-line"></i> {date}
            </span>
          </div>
        )}
        <h4 className="tjs-slider-card-title">{title}</h4>
        {desc && <p className="tjs-slider-card-desc">{desc}</p>}
        <button type="button" className="tjs-slider-card-readmore" onClick={onClick}>
          Read More <i className="ri-arrow-right-line"></i>
        </button>
      </div>
    </div>
  );
}

// Popup with a photo carousel, title and description. Also used by the Events page
// (item.html: formatted description), which adds item.facts ([{ icon, text }] under the title) and item.actions
// ([{ label, href, icon }] buttons under the description).
export function EventModal({ item, onClose }) {
  const [imgIndex, setImgIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") {
        if (zoomed) setZoomed(false);
        else onClose();
      }
    }
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // The floating admissions CTA and chatbot are fixed-position widgets that
    // can render above this modal despite its higher z-index (Chrome
    // compositing quirk with their own transform/transition layers), so hide
    // them outright instead of relying on stacking order.
    document.body.classList.add("tjs-zoom-open");
    window.tjsLenis?.stop();
    // Belt-and-braces: Lenis listens for wheel/touchmove on window in the
    // bubble phase. Stopping propagation during the capture phase (which
    // always finishes before any bubble-phase listener runs) keeps those
    // events from ever reaching Lenis, so the page behind the modal can't
    // scroll — while our own modal's native overflow-y:auto keeps working,
    // since that's the browser's own scroll behaviour, not a JS listener.
    function stopBubble(e) {
      e.stopPropagation();
    }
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
  }, [onClose, zoomed]);

  const hasMeta = item.category || item.date;
  const imgs = item.imgs && item.imgs.length > 0 ? item.imgs : item.img ? [item.img] : [];

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="tjs-modal-overlay" onClick={onClose}>
      <div className="tjs-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="tjs-modal-close" aria-label="Close" onClick={onClose}>
          <i className="ri-close-line"></i>
        </button>
        <div className="tjs-modal-scroll">
          {imgs.length > 0 ? (
            <div className="tjs-modal-img-wrap">
              <img loading="lazy"
                src={imgs[imgIndex]}
                alt={item.title}
                className="tjs-modal-img tjs-modal-img-zoomable"
                onClick={() => setZoomed(true)}
              />
              <button
                type="button"
                className="tjs-modal-zoom-btn"
                aria-label="Zoom image"
                onClick={() => setZoomed(true)}
              >
                <i className="ri-zoom-in-line"></i>
              </button>
              {imgs.length > 1 && (
                <>
                  <button
                    type="button"
                    className="tjs-modal-img-nav tjs-modal-img-prev"
                    aria-label="Previous photo"
                    onClick={() => setImgIndex((i) => (i - 1 + imgs.length) % imgs.length)}
                  >
                    <i className="ri-arrow-left-s-line"></i>
                  </button>
                  <button
                    type="button"
                    className="tjs-modal-img-nav tjs-modal-img-next"
                    aria-label="Next photo"
                    onClick={() => setImgIndex((i) => (i + 1) % imgs.length)}
                  >
                    <i className="ri-arrow-right-s-line"></i>
                  </button>
                  <div className="tjs-modal-img-dots">
                    {imgs.map((src, i) => (
                      <button
                        type="button"
                        key={src}
                        className={"tjs-modal-img-dot" + (i === imgIndex ? " active" : "")}
                        aria-label={`Show photo ${i + 1}`}
                        onClick={() => setImgIndex(i)}
                      />
                    ))}
                  </div>
                </>
              )}
              {hasMeta && (
                <div className="tjs-modal-meta-float">
                  {item.category && (
                    <span>
                      <i className="ri-price-tag-3-line"></i> {item.category}
                    </span>
                  )}
                  {item.date && (
                    <span>
                      <i className="ri-calendar-2-line"></i> {item.date}
                    </span>
                  )}
                </div>
              )}
            </div>
          ) : (
            hasMeta && (
              <div className="tjs-slider-card-meta tjs-modal-meta-noimg">
                {item.category && (
                  <span>
                    <i className="ri-price-tag-3-line"></i> {item.category}
                  </span>
                )}
                {item.date && (
                  <span>
                    <i className="ri-calendar-2-line"></i> {item.date}
                  </span>
                )}
              </div>
            )
          )}
        <div className="tjs-modal-body">
          <h3 className="tjs-modal-title">{item.title}</h3>
          {item.facts?.length > 0 && (
            <ul className="tjs-modal-facts">
              {item.facts.map((f) => (
                <li key={f.icon + f.text}>
                  <i className={f.icon} aria-hidden="true"></i>
                  {f.text}
                </li>
              ))}
            </ul>
          )}
          {item.html ? (
            // formatted text from the WordPress editor (Events page)
            <div className="tjs-modal-richtext" dangerouslySetInnerHTML={{ __html: item.html }} />
          ) : (
            (item.desc || "")
              .split("\n\n")
              .filter((para) => para.trim())
              .map((para, i) => (
                <p className="tjs-modal-desc" key={i}>{para}</p>
              ))
          )}
          {item.actions?.length > 0 && (
            <div className="tjs-modal-actions">
              {item.actions.map((a) => (
                <a key={a.href} className="tjs-modal-action" href={a.href} target="_blank" rel="noopener">
                  <i className={a.icon} aria-hidden="true"></i> {a.label}
                </a>
              ))}
            </div>
          )}
          {item.category === "Hackathon" && item.person && (
            <p className="tjs-modal-person">
              <strong>Team Members:</strong> {item.person}
            </p>
          )}
        </div>
        </div>
      </div>

      {zoomed && (
        <div
          className="tjs-modal-zoom-overlay"
          onClick={(e) => {
            e.stopPropagation();
            setZoomed(false);
          }}
        >
          <button
            type="button"
            className="tjs-modal-close"
            aria-label="Close zoomed image"
            onClick={(e) => {
              e.stopPropagation();
              setZoomed(false);
            }}
          >
            <i className="ri-close-line"></i>
          </button>
          {imgs.length > 1 && (
            <>
              <button
                type="button"
                className="tjs-modal-img-nav tjs-modal-img-prev"
                aria-label="Previous photo"
                onClick={(e) => {
                  e.stopPropagation();
                  setImgIndex((i) => (i - 1 + imgs.length) % imgs.length);
                }}
              >
                <i className="ri-arrow-left-s-line"></i>
              </button>
              <button
                type="button"
                className="tjs-modal-img-nav tjs-modal-img-next"
                aria-label="Next photo"
                onClick={(e) => {
                  e.stopPropagation();
                  setImgIndex((i) => (i + 1) % imgs.length);
                }}
              >
                <i className="ri-arrow-right-s-line"></i>
              </button>
            </>
          )}
          <img
            src={imgs[imgIndex]}
            alt={item.title}
            className="tjs-modal-zoom-img"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>,
    document.body
  );
}

// perView: cards visible at once on wide screens (3 by default; 2 for narrower
// panels such as the Sports and Fitness page).
export default function EventSlider({ items, perView = 3 }) {
  const trackRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [activeIndex, setActiveIndex] = useState(null);

  function updateScrollState() {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 1);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }

  useEffect(() => {
    updateScrollState();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateScrollState);
    window.addEventListener("resize", updateScrollState);
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  function cardStep(el) {
    const card = el.firstElementChild;
    const gap = parseFloat(getComputedStyle(el).columnGap || getComputedStyle(el).gap || "0");
    return card ? card.getBoundingClientRect().width + gap : 340;
  }

  function scroll(direction) {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * cardStep(el), behavior: "smooth" });
  }

  // Auto-advance so the slider cycles on its own — pauses on hover/touch,
  // and loops back to the start once it hits the end.
  useEffect(() => {
    const el = trackRef.current;
    if (!el || items.length < 2) return;

    let paused = false;

    function tick() {
      if (paused || activeIndex !== null) return;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      if (atEnd) {
        el.scrollTo({ left: 0, behavior: "auto" });
      } else {
        el.scrollBy({ left: cardStep(el), behavior: "auto" });
      }
    }

    function pause() {
      paused = true;
    }
    function resume() {
      paused = false;
    }

    const id = setInterval(tick, AUTO_SCROLL_INTERVAL);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, activeIndex]);

  return (
    <div className={"tjs-slider-wrap" + (perView === 2 ? " is-2up" : "")}>
      <button
        type="button"
        className="tjs-slider-nav tjs-slider-nav-prev"
        aria-label="Scroll left"
        onClick={() => scroll(-1)}
        disabled={!canScrollLeft}
      >
        <i className="ri-arrow-left-s-line"></i>
      </button>
      <div className="tjs-slider-track" ref={trackRef}>
        {items.map((item, i) => (
          <SimpleCard key={item.title + i} {...item} onClick={() => setActiveIndex(i)} />
        ))}
      </div>
      <button
        type="button"
        className="tjs-slider-nav tjs-slider-nav-next"
        aria-label="Scroll right"
        onClick={() => scroll(1)}
        disabled={!canScrollRight}
      >
        <i className="ri-arrow-right-s-line"></i>
      </button>
      {activeIndex !== null && (
        <EventModal item={items[activeIndex]} onClose={() => setActiveIndex(null)} />
      )}
    </div>
  );
}
