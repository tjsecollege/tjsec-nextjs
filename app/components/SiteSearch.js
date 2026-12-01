"use client";

// Site search in the header: makes every <form data-tjs-search> in the static header HTML
// (desktop badge row and the mobile side menu) show results while typing. Without
// JavaScript the form still works — it opens /search?q=…
// Matching: lib/searchMatch.js. The index loads on the first focus of a search box.

import { createPortal } from "react-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import { TYPES, groupResults, isExternal, loadIndex, search } from "@/lib/searchMatch";

const PER_TYPE = 4;

// Documents and other sites open in a new tab.
const inNewTab = (url) => isExternal(url) || /\.pdf($|\?)/i.test(url);

// Opens a result — from a click on its link (`event`), or from the keyboard (no event).
// A section of the page already open (e.g. #faculty) is scrolled to; anything else is a
// normal page visit.
export function openResult(url, event) {
  if (inNewTab(url)) {
    if (!event) window.open(url, "_blank", "noopener");
    return; // a click: the link's own target="_blank"
  }
  const to = new URL(url, window.location.href);
  if (to.pathname === window.location.pathname && to.hash) {
    event?.preventDefault();
    document.querySelector(".offcanvas-area")?.classList.remove("info-open");
    document.querySelector(".offcanvas-overlay")?.classList.remove("overlay-open");
    history.pushState(null, "", to.hash);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    const target = document.getElementById(decodeURIComponent(to.hash.slice(1)));
    if (target) {
      const y = target.getBoundingClientRect().top + window.scrollY - 90;
      if (window.tjsLenis) window.tjsLenis.scrollTo(y, { duration: 1 });
      else window.scrollTo({ top: y, behavior: "smooth" });
    }
  } else if (!event) {
    window.location.href = to.href;
  }
}

// One result row (header dropdown and /search page).
export function ResultLink({ item, active, onHover, onPick, className = "tjs-search-item", showIcon = true }) {
  const newTab = inNewTab(item.u);
  return (
    <a
      href={item.u}
      className={className + (active ? " active" : "")}
      onMouseEnter={onHover}
      onClick={(e) => {
        openResult(item.u, e);
        onPick?.();
      }}
      {...(newTab ? { target: "_blank", rel: "noopener" } : {})}
    >
      {showIcon && <i className={TYPES[item.k]?.icon || "ri-search-line"} aria-hidden="true"></i>}
      <span className="tjs-search-item-text">
        <span className="tjs-search-item-title">{item.t}</span>
        {item.s && <span className="tjs-search-item-sub">{item.s}</span>}
      </span>
      {newTab && <i className="ri-external-link-line tjs-search-item-ext" aria-hidden="true"></i>}
    </a>
  );
}

function SearchBox({ form }) {
  const [holder] = useState(() => {
    const el = document.createElement("div");
    el.className = "tjs-search-drop-holder";
    return el;
  });
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const state = useRef({});

  const groups = useMemo(() => (index && query.trim() ? groupResults(search(index, query), PER_TYPE) : []), [index, query]);
  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  // The key and submit handlers below read the latest results from here.
  useEffect(() => {
    state.current = { flat, active };
  });

  useEffect(() => {
    const input = form.querySelector("input");
    if (!input) return undefined;
    form.appendChild(holder);
    form.setAttribute("action", "/search");
    input.setAttribute("name", "q");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-expanded", "false");
    input.setAttribute("aria-autocomplete", "list");

    let timer;
    const load = () => loadIndex().then(setIndex);
    const onInput = () => {
      load();
      clearTimeout(timer);
      const value = input.value;
      timer = setTimeout(() => {
        setQuery(value);
        setActive(-1);
        setOpen(true);
      }, 120);
    };
    const onFocus = () => {
      load();
      if (input.value.trim()) setOpen(true);
    };
    const onKey = (e) => {
      const { flat: items, active: current } = state.current;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        if (!items.length) return;
        e.preventDefault();
        setOpen(true);
        const step = e.key === "ArrowDown" ? 1 : -1;
        // Cycles through the results and back to the text box (-1).
        setActive(((current + 1 + step + items.length + 1) % (items.length + 1)) - 1);
      } else if (e.key === "Escape") {
        setOpen(false);
        setActive(-1);
      }
    };
    const onSubmit = (e) => {
      e.preventDefault();
      const { flat: items, active: current } = state.current;
      const value = input.value.trim();
      if (current >= 0 && items[current]) {
        openResult(items[current].u);
        setOpen(false);
        return;
      }
      // A full page load, like the header's other links (its scripts expect one).
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      if (value) window.location.href = "/search?q=" + encodeURIComponent(value);
    };
    const onDocDown = (e) => {
      if (!form.contains(e.target)) setOpen(false);
    };
    input.addEventListener("input", onInput);
    input.addEventListener("focus", onFocus);
    input.addEventListener("keydown", onKey);
    form.addEventListener("submit", onSubmit);
    document.addEventListener("pointerdown", onDocDown);
    return () => {
      clearTimeout(timer);
      input.removeEventListener("input", onInput);
      input.removeEventListener("focus", onFocus);
      input.removeEventListener("keydown", onKey);
      form.removeEventListener("submit", onSubmit);
      document.removeEventListener("pointerdown", onDocDown);
      holder.remove();
    };
  }, [form, holder]);

  const show = open && query.trim().length > 0;
  useEffect(() => {
    form.querySelector("input")?.setAttribute("aria-expanded", show ? "true" : "false");
    form.classList.toggle("tjs-search-open", show);
  }, [form, show]);

  if (!show) return null;
  return createPortal(
    <div className="tjs-search-drop" role="listbox" data-lenis-prevent>
      {!index ? (
        <p className="tjs-search-note">Searching…</p>
      ) : groups.length === 0 ? (
        <p className="tjs-search-note">
          No results for “{query.trim()}”. Try another word, e.g. <b>hostel</b>, <b>CSE</b> or <b>placements</b>.
        </p>
      ) : (
        <>
          {groups.map((g) => (
            <div className="tjs-search-group" key={g.type}>
              <p className="tjs-search-group-title">{TYPES[g.type].label}</p>
              {g.items.map((item) => {
                const i = flat.indexOf(item);
                return <ResultLink key={item.k + item.t + item.u} item={item} active={i === active} onHover={() => setActive(i)} onPick={() => setOpen(false)} />;
              })}
            </div>
          ))}
          <a className="tjs-search-all" href={"/search?q=" + encodeURIComponent(query.trim())}>
            See all results <i className="ri-arrow-right-line" aria-hidden="true"></i>
          </a>
        </>
      )}
    </div>,
    holder
  );
}

// Nothing is drawn until someone types, so the server's (empty) render and the browser's
// first render match although only the browser can see the header's forms.
export default function SiteSearch() {
  const [forms] = useState(() => (typeof document === "undefined" ? [] : [...document.querySelectorAll("form[data-tjs-search]")]));
  return forms.map((form, i) => <SearchBox key={i} form={form} />);
}
