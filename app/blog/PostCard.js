import Link from "next/link";
import { formatDate } from "@/lib/events";

export const POST_FALLBACK_IMAGE = "/assets/images/campus/campus-road-01.jpg";

// A post in the home page's "Read Our Latest News" card style (template .rs-blog-item).
// post: see getPosts() in lib/wordpress.js
export default function PostCard({ post }) {
  const href = `/blog/${post.slug}`;
  return (
    <article className="rs-blog-item tjs-blog-card">
      <div className="rs-blog-shape">
        <img loading="lazy" src="/assets/images/shape/three-line-shape.webp" alt="" />
      </div>
      <div className="rs-blog-thumb">
        <Link href={href} tabIndex={-1} aria-hidden="true">
          <img loading="lazy" src={post.image?.url || POST_FALLBACK_IMAGE} alt={post.image?.alt || post.title} />
        </Link>
      </div>
      <div className="rs-blog-content">
        <div className="rs-blog-meta">
          {post.categories.length > 0 && (
            <span className="rs-blog-meta-item">
              <i className="ri-price-tag-3-line"></i>
              {post.categories.map((c) => c.name).join(", ")}
            </span>
          )}
          <span className="rs-blog-meta-item">
            <i className="ri-calendar-line"></i>
            {formatDate(post.date)}
          </span>
        </div>
        <h5 className="rs-blog-title">
          <Link href={href}>{post.title}</Link>
        </h5>
        {post.excerpt && <p className="tjs-blog-excerpt">{post.excerpt}</p>}
        <Link className="tjs-blog-more" href={href}>
          Read More <i className="ri-arrow-right-line"></i>
        </Link>
      </div>
    </article>
  );
}
