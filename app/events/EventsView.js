"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { EventModal } from "../departments/EventSlider";
import { DEFAULT_VENUE, formatEventDate } from "@/lib/events";

const FALLBACK_IMAGE = "/assets/images/campus/campus-road-01.jpg";

// The popup's content: cover photo first, then the event photos.
function modalItem(event, upcoming) {
  const imgs = [...new Set([event.image, ...event.photos.map((p) => p.url)].filter(Boolean))];
  const facts = [
    event.time && { icon: "ri-time-line", text: event.time },
    { icon: "ri-map-2-line", text: event.venue || DEFAULT_VENUE },
    event.organiser && { icon: "ri-team-line", text: `Organised by ${event.organiser}` },
  ].filter(Boolean);
  const actions = [
    upcoming && event.registerLink && { label: "Register", href: event.registerLink, icon: "ri-edit-box-line" },
    event.document && { label: upcoming ? "Brochure (PDF)" : "Event Report (PDF)", href: event.document, icon: "ri-file-pdf-2-line" },
  ].filter(Boolean);
  return {
    title: event.title,
    date: formatEventDate(event.startDate, event.endDate) || "Date to be announced",
    imgs,
    desc: event.description,
    html: event.descriptionHtml,
    facts,
    actions,
  };
}

function EventCard({ event, upcoming, onOpen }) {
  const date = formatEventDate(event.startDate, event.endDate) || "Date to be announced";
  const time = event.time || (upcoming ? "Time to be announced" : "");
  const photoCount = event.photos.length;
  function onKeyDown(e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onOpen();
    }
  }
  return (
    <article className="rs-event-item tjs-event-card" id={event.id} role="button" tabIndex={0} onClick={onOpen} onKeyDown={onKeyDown}>
      <div className="rs-event-shape">
        <img loading="lazy" src="/assets/images/shape/three-line-shape.webp" alt="" />
      </div>
      <div className="rs-event-thumb">
        <img loading="lazy" src={event.image || FALLBACK_IMAGE} alt={event.title} />
      </div>
      <div className="rs-event-content">
        <div className="rs-event-meta">
          <span className="rs-event-meta-item">
            <i className="ri-calendar-line"></i>
            {date}
          </span>
          {time && (
            <span className="rs-event-meta-item">
              <i className="ri-time-line"></i>
              {time}
            </span>
          )}
        </div>
        <h5 className="rs-event-title">{event.title}</h5>
        <span className="rs-event-meta-item">
          <i className="ri-map-2-line"></i>
          {event.venue || DEFAULT_VENUE}
        </span>
        {event.organiser && (
          <span className="rs-event-meta-item tjs-event-organiser">
            <i className="ri-team-line"></i>
            {event.organiser}
          </span>
        )}
        <span className="tjs-event-more">
          {!upcoming && photoCount > 0 ? `View Photos (${photoCount})` : "View Details"} <i className="ri-arrow-right-line"></i>
        </span>
      </div>
    </article>
  );
}

const TABS = [
  { id: "upcoming", label: "Upcoming Events", empty: "No upcoming events right now — please check back soon." },
  { id: "past", label: "Past Events", empty: "Past events will be added soon." },
];

// upcoming / past: see getEvents() in lib/wordpress.js. A link to /events#<event id>
// (used by the home page cards and bar) opens that event's popup.
export default function EventsView({ upcoming, past }) {
  const lists = { upcoming, past };
  const [tab, setTab] = useState(upcoming.length || !past.length ? "upcoming" : "past");
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    function fromHash() {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const where = upcoming.some((e) => e.id === id) ? "upcoming" : past.some((e) => e.id === id) ? "past" : null;
      if (where) {
        setTab(where);
        setOpenId(id);
      }
    }
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [upcoming, past]);

  const open = useCallback((id) => {
    setOpenId(id);
    window.history.replaceState(null, "", `#${id}`);
  }, []);
  const close = useCallback(() => {
    setOpenId(null);
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }, []);

  const list = lists[tab];
  const active = openId && (upcoming.find((e) => e.id === openId) || past.find((e) => e.id === openId));
  const activeUpcoming = active && upcoming.includes(active);

  return (
    <>
      <section className="tjs-subpage-banner" style={{ backgroundImage: "url(/assets/images/about_bg.jpg)" }}>
        <h1>Events</h1>
        <nav className="tjs-subpage-crumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <span>Events</span>
        </nav>
      </section>

      <div className="tjs-dept-page">
        <section className="tjs-dept-section">
          <h2 className="tjs-subpage-title">
            <span className="tjs-subpage-title-bar"></span>
            Campus Events
          </h2>

          <div className="tjs-events-tabs" role="tablist" aria-label="Events">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                className={"tjs-events-tab" + (tab === t.id ? " active" : "")}
                onClick={() => setTab(t.id)}
              >
                {t.label}
                <span className="tjs-events-tab-count">{lists[t.id].length}</span>
              </button>
            ))}
          </div>

          <div className="rs-event-one tjs-events-board" role="tabpanel">
            {list.length ? (
              <div className="rs-event-wrapper">
                {list.map((event) => (
                  <EventCard key={event.id} event={event} upcoming={tab === "upcoming"} onOpen={() => open(event.id)} />
                ))}
              </div>
            ) : (
              <p className="tjs-dept-pending">{TABS.find((t) => t.id === tab).empty}</p>
            )}
          </div>
        </section>
      </div>

      {active && <EventModal key={active.id} item={modalItem(active, activeUpcoming)} onClose={close} />}
    </>
  );
}
