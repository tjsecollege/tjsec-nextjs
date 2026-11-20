"use client";

import Link from "next/link";
import { useState } from "react";
import PostCard from "./PostCard";

const PAGE_SIZE = 10;

// posts: see getPosts() in lib/wordpress.js. Category buttons appear once posts use
// more than one category; "Show more" reveals the posts PAGE_SIZE at a time.
export default function BlogView({ posts }) {
  const [category, setCategory] = useState("");
  const [shown, setShown] = useState(PAGE_SIZE);

  const categories = [];
  for (const p of posts) {
    for (const c of p.categories) if (!categories.some((x) => x.slug === c.slug)) categories.push(c);
  }
  const showFilter = categories.length > 1 || (categories.length === 1 && posts.some((p) => !p.categories.length));
  const list = category ? posts.filter((p) => p.categories.some((c) => c.slug === category)) : posts;

  function pick(slug) {
    setCategory(slug);
    setShown(PAGE_SIZE);
  }

  return (
    <>
      <section className="tjs-subpage-banner" style={{ backgroundImage: "url(/assets/images/about_bg.jpg)" }}>
        <h1>Blog &amp; News</h1>
        <nav className="tjs-subpage-crumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <span>Blog &amp; News</span>
        </nav>
      </section>

      <div className="tjs-dept-page">
        <section className="tjs-dept-section">
          <h2 className="tjs-subpage-title">
            <span className="tjs-subpage-title-bar"></span>
            Read Our Latest News
          </h2>

          {showFilter && (
            <div className="tjs-events-tabs" role="group" aria-label="Filter by category">
              {[{ slug: "", name: "All" }, ...categories].map((c) => (
                <button
                  key={c.slug || "all"}
                  type="button"
                  aria-pressed={category === c.slug}
                  className={"tjs-events-tab" + (category === c.slug ? " active" : "")}
                  onClick={() => pick(c.slug)}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}

          <div className="rs-blog-one tjs-events-board">
            {list.length ? (
              <div className="rs-blog-wrapper">
                {list.slice(0, shown).map((post) => (
                  <PostCard key={post.slug} post={post} />
                ))}
              </div>
            ) : (
              <p className="tjs-dept-pending">News and blog posts will be added soon.</p>
            )}
            {list.length > shown && (
              <div className="tjs-blog-showmore">
                <button type="button" className="tjs-events-tab" onClick={() => setShown((n) => n + PAGE_SIZE)}>
                  Show More <i className="ri-arrow-down-s-line"></i>
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
