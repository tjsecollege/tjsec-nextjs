"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TYPES, groupResults, loadIndex, search } from "@/lib/searchMatch";
import { ResultLink } from "../components/SiteSearch";

const ALL_PER_TYPE = 6; // results per type on the "All" tab
const SUGGESTIONS =["Admissions", "CSE", "Hostel", "Placements", "Transport", "Scholarship", "Events", "Faculty"];

export default function SearchView({ initialQuery }) {
  const [query, setQuery] = useState(initialQuery);
  const [index, setIndex] = useState(null);
  const [tab, setTab] = useState("all");

  useEffect(() => {
    loadIndex().then(setIndex);
  }, []);

  // Keeps the address (/search?q=…) in step with the box, so a result list can be shared.
  useEffect(() => {
    const t = setTimeout(() => {
      const q = query.trim();
      history.replaceState(null, "", q ? "/search?q=" + encodeURIComponent(q) : "/search");
    }, 400);
    return () => clearTimeout(t);
  }, [query]);

  const results = index && query.trim() ? search(index, query) : [];
  const groups = groupResults(results);
  const tabs = [{ type: "all", label: "All", total: results.length }, ...groups.map((g) => ({ type: g.type, label: TYPES[g.type].label, total: g.total }))];
  const current = tabs.some((t) => t.type === tab) ? tab : "all";
  const shown = current === "all" ? groups : groups.filter((g) => g.type === current);

  return (
    <>
      <section className="tjs-subpage-banner" style={{ backgroundImage: "url(/assets/images/about_bg.jpg)" }}>
        <h1>Search</h1>
        <nav className="tjs-subpage-crumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <span>Search</span>
        </nav>
      </section>

      <div className="tjs-dept-page">
        <section className="tjs-dept-section tjs-search-page">
          <form className="tjs-search-page-box" role="search" onSubmit={(e) => e.preventDefault()}>
            <i className="ri-search-line" aria-hidden="true"></i>
            <input
              type="search"
              name="q"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search departments, faculty, events, documents…"
              aria-label="Search the website"
              autoComplete="off"
              autoFocus={!initialQuery}
            />
          </form>

          {!query.trim() ? (
            <div className="tjs-search-suggest">
              <p>Popular searches:</p>
              {SUGGESTIONS.map((s) => (
                <button type="button" key={s} onClick={() => setQuery(s)}>
                  {s}
                </button>
              ))}
            </div>
          ) : !index ? (
            <p className="tjs-search-status">Searching…</p>
          ) : !results.length ? (
            <div className="tjs-search-status">
              <p>
                No results for <b>“{query.trim()}”</b>.
              </p>
              <p>
                Check the spelling or try a shorter word. You can also <Link href="/contact">contact us</Link> or ask our chat
                assistant.
              </p>
            </div>
          ) : (
            <>
              <p className="tjs-search-status">
                {results.length === 200 ? "200+" : results.length} result{results.length === 1 ? "" : "s"} for <b>“{query.trim()}”</b>
              </p>
              <div className="tjs-events-tabs tjs-search-tabs" role="tablist" aria-label="Result types">
                {tabs.map((t) => (
                  <button
                    key={t.type}
                    type="button"
                    role="tab"
                    aria-selected={current === t.type}
                    className={"tjs-events-tab" + (current === t.type ? " active" : "")}
                    onClick={() => setTab(t.type)}
                  >
                    {t.label}
                    <span className="tjs-events-tab-count">{t.total}</span>
                  </button>
                ))}
              </div>
              {shown.map((g) => (
                <div className="tjs-search-result-group" key={g.type}>
                  {current === "all" && (
                    <h3>
                      <i className={TYPES[g.type].icon} aria-hidden="true"></i>
                      {TYPES[g.type].label}
                    </h3>
                  )}
                  <div className="tjs-search-result-list">
                    {(current === "all" ? g.items.slice(0, ALL_PER_TYPE) : g.items).map((item) => (
                      <ResultLink key={item.k + item.t + item.u} item={item} className="tjs-search-result" showIcon={false} />
                    ))}
                  </div>
                  {current === "all" && g.total > ALL_PER_TYPE && (
                    <button type="button" className="tjs-search-more" onClick={() => setTab(g.type)}>
                      View all {g.total} {TYPES[g.type].label.toLowerCase()} <i className="ri-arrow-right-line" aria-hidden="true"></i>
                    </button>
                  )}
                </div>
              ))}
            </>
          )}
        </section>
      </div>
    </>
  );
}
